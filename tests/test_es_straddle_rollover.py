"""Offline TWS fixtures. Real quarterly dates, synthetic quotes and IDs."""
import copy
import tempfile
import unittest
from collections import deque
from datetime import date, datetime
from pathlib import Path
from types import SimpleNamespace as N
from unittest.mock import Mock, patch

from ib_insync import ComboLeg, Contract
from es_straddle.core import D, ET, Engine, Quote, Snapshot
from es_straddle.recovery import RecoveryError, load_record, new_record
from es_straddle.rollover import delivery_windows
from es_straddle.tws import TWS, save


def future(cid, symbol, expiry):
    c = Contract(symbol='ES', secType='FUT', tradingClass='ES', exchange='CME',
                 currency='USD', multiplier='50', localSymbol=symbol, conId=cid,
                 lastTradeDateOrContractMonth=expiry)
    return N(contract=c, contractMonth=expiry[:6], realExpirationDate=expiry)


def ladder():
    return [future(3, 'ESM7', '20270617'), future(1, 'ESZ6', '20261218'),
            future(4, 'ESU7', '20270917'), future(2, 'ESH7', '20270319'),
            future(5, 'ESZ7', '20271217')]


class DeliveryTests(unittest.TestCase):
    def test_quarters_including_holiday_adjusted_june_and_december_wrap(self):
        for day, cid in [('2026-12-16', 1), ('2026-12-17', 2), ('2026-12-20', 2),
                         ('2027-03-15', 2), ('2027-03-18', 3), ('2027-06-16', 4),
                         ('2027-09-16', 5)]:
            with self.subTest(day=day):
                first, dates = next(delivery_windows(ladder(), date.fromisoformat(day)))
                self.assertEqual(first.conId, cid)
                self.assertTrue(all(d < first.lastTradeDateOrContractMonth for d in dates))

    def test_no_weekends_or_quarterly_morning_as_pm(self):
        windows = delivery_windows(ladder(), date(2027, 3, 17))
        self.assertEqual([(c.conId, d) for c, d in windows],
                         [(2, {'20270318'}), (3, {'20270319'})])

    def test_empty_missing_duplicate_or_wrong_delivery_rejected(self):
        for details in ([], [ladder()[0]], ladder() + [ladder()[3]],
                        [future(2, 'ESH7', '20270319'), future(2, 'ESM7', '20270617')]):
            with self.assertRaises(ValueError):
                list(delivery_windows(details, date(2026, 12, 20)))
        for key, bad in [('symbol', 'MES'), ('exchange', 'SMART'), ('multiplier', '5'),
                         ('secType', 'CONTFUT'), ('currency', 'EUR'), ('tradingClass', 'MES'),
                         ('lastTradeDateOrContractMonth', '20270318')]:
            rows = ladder()
            setattr(rows[3].contract, key, bad)
            with self.subTest(key=key), self.assertRaises(ValueError):
                list(delivery_windows(rows, date(2026, 12, 20)))


class SelectionTests(unittest.TestCase):
    def setUp(self):
        self.a = a = TWS.__new__(TWS)
        a.Contract, a.ComboLeg = Contract, ComboLeg
        a.auto_rollover, a.underlying_id, a.expiry_zone = True, 1, ET
        a.combo_tick = D('.25')
        a.quotes, a.quote_history, a.generation = {}, deque(), 0
        self.legs = {}
        self.listings = {1: ['20261218'], 2: ['20261218', '20261221', '20270318', '20270319'],
                         3: ['20270319', '20270322']}
        self.overrides = {}
        a.ib = Mock()
        a.ib.reqContractDetails.side_effect = self.details
        a.ib.reqSecDefOptParams.side_effect = lambda *args: [
            N(underlyingConId=str(args[-1]), tradingClass='EW3', multiplier='50',
              exchange='CME', expirations=self.listings[args[-1]], strikes=[7000, 7050])]
        a.ib.reqTickers.side_effect = lambda c: [
            N(marketDataType=1, time=self.clock, bid=7000 if c.conId == 2 else 7050,
              ask=7000.25 if c.conId == 2 else 7050.25)]
        a.ib.reqMarketRule.return_value = [N(lowEdge=0, increment=.25)]
        a.quote = lambda c: Quote(D('20.25'), D('20.50'), self.clock, self.clock)
        self.args = N(account='DU_TEST', client_id=1820, port=7497,
                      auto_rollover=True, underlying_id=1)

    def details(self, c):
        if c.conId:
            return [self.legs[c.conId]]
        if c.secType == 'FUT':
            return ladder()
        expiry = c.lastTradeDateOrContractMonth
        cid = 2 if expiry < '20270319' else 3
        c.conId = cid * 100 + (1 if c.right == 'C' else 2)
        start = self.clock.strftime('%Y%m%d')
        d = N(contract=c, underConId=cid, realExpirationDate=expiry, lastTradeTime='16:00:00',
              tradingHours=f'{start}:1800-{expiry}:1600', timeZoneId='America/New_York',
              validExchanges='CME', marketRuleIds='235')
        if c.right == 'P':
            vars(d).update(self.overrides)
        self.legs[c.conId] = d
        return [d]

    def select(self, day):
        self.clock = datetime.fromisoformat(day + 'T20:20:00').replace(tzinfo=ET)
        with patch('es_straddle.tws.now', return_value=self.clock):
            return self.a.select(self.clock)

    def test_expired_anchor_never_quoted_on_december_incident_dates(self):
        for day, expiry in [('2026-12-17', '20261218'), ('2026-12-20', '20261221')]:
            plan = self.select(day)
            self.assertEqual(plan.underlying_id, 2)
            self.assertEqual(plan.expiry_at.strftime('%Y%m%d'), expiry)
            self.assertEqual(self.a.selection_report['future'], 'ESH7')
            self.assertEqual(self.a.ib.reqTickers.call_args.args[0].conId, 2)
            self.assertEqual(self.a.underlying_id, 1)
        self.a.ib.placeOrder.assert_not_called()

    def test_running_worker_rolls_only_when_pm_delivery_changes(self):
        before = self.select('2027-03-17')
        after = self.select('2027-03-18')
        self.assertEqual((before.underlying_id, before.strike), (2, 7000))
        self.assertEqual((after.underlying_id, after.strike), (3, 7050))
        self.assertEqual(after.expiry_at.isoformat(), '2027-03-19T16:00:00-04:00')
        self.assertEqual((after.call_id, after.put_id), (301, 302))
        cmd, = Engine(after).step(Snapshot(self.clock))
        self.assertEqual((cmd.action, cmd.quantity, D(cmd.price)), ('SELL', 10, D('40.75')))

    def test_missing_listing_before_boundary_considers_next_quarter(self):
        self.listings[2] = ['20270319']
        self.assertEqual(self.select('2027-03-17').underlying_id, 3)
        self.a.ib.reqTickers.assert_called_once()

    def test_invalid_pair_cannot_be_used(self):
        self.listings[3] = ['20270319']
        for fields in [dict(underConId=2), dict(lastTradeTime='09:30:00'),
                       dict(tradingHours='20270319:CLOSED')]:
            self.overrides = fields
            with self.subTest(fields=fields), self.assertRaises(ValueError):
                self.select('2027-03-18')
        self.a.ib.placeOrder.assert_not_called()

    def test_transport_failure_does_not_guess_another_quarter(self):
        self.a.ib.reqTickers.side_effect = TimeoutError()
        with self.assertRaises(TimeoutError):
            self.select('2027-03-17')
        self.assertEqual(self.a.selection_report['stage'], 'future_quote')
        self.a.ib.reqSecDefOptParams.assert_called_once()
        self.a.ib.placeOrder.assert_not_called()

    def test_ambiguous_leg_blocks_selection(self):
        def duplicate(c):
            rows = self.details(c)
            return rows * 2 if c.right == 'P' else rows
        self.a.ib.reqContractDetails.side_effect = duplicate
        with self.assertRaisesRegex(ValueError, 'Ambiguous ES option'):
            self.select('2027-03-17')
        self.a.ib.placeOrder.assert_not_called()

    def test_fixed_journal_remains_compatible_when_auto_is_enabled(self):
        plan = self.select('2026-12-20')
        self.args.underlying_id = plan.underlying_id
        self.args.auto_rollover = False
        record = new_record(plan, Engine(plan), self.args, self.clock)
        self.assertNotIn('rollover_anchor_id', record['identity'])
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / 'test.json'
            save(path, record)
            self.args.auto_rollover = True
            self.assertEqual(load_record(path, self.args)[1], plan)

    def test_restart_pins_selected_future_and_revalidates_exact_legs(self):
        plan = self.select('2027-03-18')
        record = new_record(plan, Engine(plan), self.args, self.clock)
        self.assertEqual(record['identity']['underlying_id'], 3)
        with tempfile.TemporaryDirectory() as root:
            path = Path(root) / 'test.json'
            save(path, record)
            loaded, recovered = load_record(path, self.args)
            self.a.ib.reset_mock()
            self.a.restore(recovered, loaded)
            self.a.ib.reqSecDefOptParams.assert_not_called()
            self.assertEqual([x.args[0].conId for x in self.a.ib.reqContractDetails.call_args_list],
                             [301, 302])
            self.legs[301].underConId = 2
            with self.assertRaises(RecoveryError):
                self.a.restore(recovered, loaded)
            for change in [dict(auto_rollover=False), dict(underlying_id=2),
                           dict(client_id=7), dict(account='DU_OTHER')]:
                with self.assertRaises(RecoveryError):
                    load_record(path, N(**{**vars(self.args), **change}))
            for section in ('plan', 'identity'):
                bad = copy.deepcopy(record)
                bad[section]['underlying_id'] = 2
                save(path, bad)
                with self.assertRaises(RecoveryError):
                    load_record(path, self.args)
