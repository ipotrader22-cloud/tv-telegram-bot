"""Map each possible PM expiry to its own delivery future, using TWS dates."""
from datetime import datetime, timedelta


def delivery_windows(details, entry_day):
    """Yield (future, eligible YYYYMMDD dates) in order of option expiration.

    Quarterly ES settles in the morning. A PM option on that same date
    delivers into the following quarter. Use actual dates including holidays.
    """
    by_month = {}
    ids = set()
    for detail in details:
        c = detail.contract
        if (c.secType, c.symbol, c.tradingClass, c.exchange, c.currency, c.multiplier) != (
                'FUT', 'ES', 'ES', 'CME', 'USD', '50'):
            raise ValueError('Unexpected contract in CME ES futures list')
        expiry = datetime.strptime(detail.realExpirationDate, '%Y%m%d').date()
        month = expiry.strftime('%Y%m')
        if (expiry.month not in (3, 6, 9, 12) or detail.contractMonth != month
                or c.lastTradeDateOrContractMonth != expiry.strftime('%Y%m%d')
                or c.conId <= 0 or not c.localSymbol):
            raise ValueError('Unverified quarterly ES delivery date or contract')
        if month in by_month or c.conId in ids:
            raise ValueError('Ambiguous quarterly ES delivery')
        by_month[month] = (expiry, c)
        ids.add(c.conId)

    quarters = sorted(by_month.values(), key=lambda row: row[0])
    upcoming = (entry_day + timedelta(days=i) for i in range(1, 5))
    pending = [day for day in upcoming if day.weekday() < 5]
    for expiry, future in quarters:
        if not pending:
            return
        dates = [day for day in pending if day < expiry]
        if not dates:
            continue
        # Delivery must be this quarter or the next within the roll month.
        first = dates[0]
        months = (expiry.year - first.year) * 12 + expiry.month - first.month
        if months > 3:
            raise ValueError('Gap in CME ES futures list')
        yield future, {day.strftime('%Y%m%d') for day in dates}
        pending = pending[len(dates):]
    if pending:
        raise ValueError('No verified quarterly ES future for upcoming PM expiry')
