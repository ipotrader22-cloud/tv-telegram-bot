"""Offline scheduler ordering, contention and twelve-symbol execution fixtures."""
import asyncio
import json
import os
import unittest
from unittest.mock import AsyncMock, patch
from tests import test_smio_demo_lifecycle as fixtures
from tests.test_smio_demo_lifecycle import signal


class SchedulerTests(unittest.IsolatedAsyncioTestCase):
    setUp = fixtures.LifecycleTests.setUp
    tearDown = fixtures.LifecycleTests.tearDown
    snapshot = fixtures.LifecycleTests.snapshot
    open_position = fixtures.LifecycleTests.open_position

    async def test_priority_and_deterministic_latency(self):
        # Identical injected service costs for old and new order. These are
        # scheduler delays, not real IB execution latency.
        results = {}
        for baseline in (True, False):
            clock = [0.0]
            observed = []
            async def inbox(): clock[0] += 30
            async def reconcile(): clock[0] += 20
            async def eod(): observed.append(clock[0]); clock[0] += 12
            self.engine.process_inbox = inbox
            self.engine.reconcile = reconcile
            self.engine.eod_failsafe_pass = eod
            with patch('bridge.smio_demo_adapter.time.monotonic', side_effect=lambda: clock[0]):
                if baseline:
                    await inbox(); await reconcile(); await eod()
                else:
                    await self.engine.maintenance_pass()
            results['baseline' if baseline else 'patched'] = {'eod_evaluation_delay_seconds': observed[0], 'pass_seconds': clock[0]}
        self.assertEqual(results['baseline']['eod_evaluation_delay_seconds'], 50)
        self.assertEqual(results['patched']['eod_evaluation_delay_seconds'], 0)
        self.assertEqual(self.engine.health['eod_failsafe_pass_duration_ms'],12000)
        self.assertEqual(self.engine.health['maintenance_duration_ms'],62000)
        print('SCHEDULER_MEASUREMENT ' + json.dumps(results, sort_keys=True))

    async def test_overlap_is_skipped_and_cancellation_releases_claim(self):
        entered, release = asyncio.Event(), asyncio.Event()
        async def eod(): entered.set(); await release.wait()
        self.engine.eod_failsafe_pass = AsyncMock(side_effect=eod)
        self.engine.process_inbox = AsyncMock()
        self.engine.reconcile = AsyncMock()
        task = asyncio.create_task(self.engine.maintenance_pass())
        await entered.wait()
        await asyncio.gather(*(self.engine.maintenance_pass() for _ in range(12)))
        self.assertEqual(self.engine.health['maintenance_overlap_skipped'],12)
        self.engine.eod_failsafe_pass.assert_awaited_once()
        task.cancel()
        with self.assertRaises(asyncio.CancelledError): await task
        self.assertFalse(self.engine._maintenance_running)
        release.set()
        await self.engine.maintenance_pass()
        self.engine.process_inbox.assert_awaited_once()

    async def test_failed_eod_does_not_starve_other_phases(self):
        self.engine.eod_failsafe_pass = AsyncMock(side_effect=ConnectionError('private text'))
        self.engine.process_inbox = AsyncMock()
        self.engine.reconcile = AsyncMock()
        await self.engine.maintenance_pass()
        self.assertEqual(self.engine.health['eod_failsafe_pass_error'],'ConnectionError')
        self.assertNotIn('private text',json.dumps(self.engine.health))
        self.engine.process_inbox.assert_awaited_once()
        self.engine.reconcile.assert_awaited_once()

    async def test_twelve_symbols_close_before_slow_maintenance_with_backlog(self):
        positions = {}
        original_fill = self.core.ib.fill
        def fill(trade, qty, price):
            original_fill(trade,qty,price)
            positions[trade.contract.symbol] += qty if trade.order.action=='BUY' else -qty
        self.core.ib.fill = fill
        self.core.get_position_size = AsyncMock(side_effect=lambda symbol: positions.get(symbol,0))
        for i in range(12):
            symbol = 'QA' + chr(65+i)
            positions[symbol] = 0
            data = json.loads(json.dumps(signal()).replace('APA',symbol))
            # Normal Render -> bridge transport adds this before the broker sees it.
            data['render_forwarded_at'] = self.now.isoformat()
            self.snapshot(data)
            self.assertEqual((await self.engine.handle(data))['status'],'smio_demo_accepted')
            entry = next(t for t in self.core.ib.history if t.contract.symbol==symbol and t.order.orderRef.startswith('SMIOE_'))
            self.core.ib.fill(entry,10,100)
            await self.engine.reconcile()
        # Existing entry deliveries intentionally remain pending: outage/backlog.
        self.assertEqual(len(self.core.outbox),12)
        self.now = self.now.replace(hour=15,minute=55)
        entered, release = asyncio.Event(), asyncio.Event()
        async def slow_inbox(): entered.set(); await release.wait()
        self.engine.process_inbox = slow_inbox
        with patch.dict(os.environ,{'SMIO_DEMO_EOD_FAILSAFE_ENABLED':'1'}):
            task = asyncio.create_task(self.engine.maintenance_pass())
            await asyncio.wait_for(entered.wait(),10)
            self.assertTrue(all(q==0 for q in positions.values()))
            self.assertEqual(sum(x.startswith('SMIOC_') for x in self.core.ib.mutations),12)
            release.set(); await task
            await self.engine.maintenance_pass()
        self.assertEqual(sum(x.startswith('SMIOC_') for x in self.core.ib.mutations),12)
        # Publication ordering remains unchanged: entries must ACK before exits.
        self.assertEqual(len(self.core.outbox),12)
        entry_callbacks = list(self.core.outbox.values())
        self.core.outbox.clear()  # fixture-only successful entry ACKs
        await self.engine.reconcile()
        self.assertEqual(len(self.core.outbox),12)
        self.assertTrue(all(p['broker_confirmed_flat'] for p in self.core.outbox.values()))
        # Optional cross-patch handoff contains only synthetic broker fixtures.
        output = os.getenv('VECO_CALLBACK_FIXTURE_OUTPUT')
        if output:
            from pathlib import Path
            Path(output).write_text(json.dumps({'entries': entry_callbacks,
                'exits': list(self.core.outbox.values())}), encoding='utf-8')

    async def test_broker_lock_contention_does_not_bypass_evidence(self):
        await self.open_position(signal())
        self.now = self.now.replace(hour=15,minute=55)
        await self.core.ib_lock.acquire()
        before = list(self.core.ib.mutations)
        with patch.dict(os.environ,{'SMIO_DEMO_EOD_FAILSAFE_ENABLED':'1'}):
            task = asyncio.create_task(self.engine.maintenance_pass())
            await asyncio.sleep(0)
            self.assertEqual(self.core.ib.mutations,before)
            self.core.ib_lock.release()
            await task
        self.assertEqual(sum(x.startswith('SMIOC_') for x in self.core.ib.mutations),1)


if __name__ == '__main__': unittest.main()
