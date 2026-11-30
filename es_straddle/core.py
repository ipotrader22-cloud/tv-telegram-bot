"""Deterministic ES straddle coordinator; no broker imports or network effects."""
from dataclasses import dataclass, field, asdict
from datetime import datetime, timedelta, time
from decimal import Decimal, ROUND_CEILING, ROUND_HALF_UP
from zoneinfo import ZoneInfo

ET = ZoneInfo("America/New_York")
D = Decimal
TERMINAL = {"Filled", "Cancelled", "ApiCancelled", "Inactive"}
QUOTE_MAX_AGE = timedelta(seconds=5)
MAYDAY_CONFIRMATION = timedelta(seconds=3)

def decimal(value):
    result = D(str(value))
    if not result.is_finite():
        raise ValueError("Nonfinite price")
    return result

def target_price(credit):
    credit = decimal(credit)
    if credit <= 0:
        raise ValueError("Entry credit must be positive")
    raw_target = credit * D(".865")
    tick = D(".50") if raw_target > D("100") else D(".25")
    return (raw_target / tick).to_integral_value(rounding=ROUND_CEILING) * tick

def midpoint(bid, ask, tick):
    bid, ask, tick = map(decimal, (bid, ask, tick))
    if not 0 < bid <= ask or tick <= 0:
        raise ValueError("Invalid bid/ask/tick")
    # Owner-approved: round once to the nearest tick, ties to higher credit.
    # The resulting Plan freezes this price; subsequent quotes never reprice it.
    value = (bid + ask) / 2
    rounded = (value / tick).to_integral_value(rounding=ROUND_HALF_UP) * tick
    if rounded <= 0:
        raise ValueError('Rounded midpoint is not positive')
    return rounded

@dataclass(frozen=True)
class Quote:
    bid: Decimal
    ask: Decimal
    bid_at: datetime
    ask_at: datetime
    live: bool = True

    def valid(self, now):
        try:
            return (self.live and 0 < decimal(self.bid) <= decimal(self.ask)
                    and all(t.tzinfo is not None and
                            timedelta(0) <= now - t <= QUOTE_MAX_AGE
                            for t in (self.bid_at, self.ask_at)))
        except (ValueError, TypeError):
            return False

@dataclass(frozen=True)
class Plan:
    session: str
    entry_at: datetime
    expiry_at: datetime
    call_id: int
    put_id: int
    underlying_id: int
    strike: Decimal
    entry_limit: Decimal
    entry_tick: Decimal

    def validate(self, now):
        if now.tzinfo is None:
            raise ValueError("Aware clock required")
        entry, expiry = self.entry_at.astimezone(ET), self.expiry_at.astimezone(ET)
        if (self.entry_at.tzinfo is None or self.expiry_at.tzinfo is None
                or entry.time() != time(20, 20)
                or expiry.time() != time(16)
                or entry.weekday() in (4, 5)
                or not 0 < (expiry.date() - entry.date()).days <= 4
                or expiry.weekday() > 4
                or self.session != entry.date().isoformat()
                or len({self.call_id, self.put_id, self.underlying_id}) != 3
                or min(self.call_id, self.put_id, self.underlying_id) <= 0
                or decimal(self.strike) <= 0
                or decimal(self.entry_limit) <= 0
                or decimal(self.entry_tick) <= 0
                or decimal(self.entry_limit) % decimal(self.entry_tick)):
            raise ValueError("Invalid ES PM-expiry plan")

    @property
    def close_at(self):
        return self.expiry_at - timedelta(minutes=5)

@dataclass(frozen=True)
class Order:
    ref: str
    status: str
    filled: int = 0
    average: Decimal = D("0")
    proven: bool = True

@dataclass
class Snapshot:
    now: datetime
    orders: dict = field(default_factory=dict)
    call_position: int = 0
    put_position: int = 0
    call_quote: Quote | None = None
    put_quote: Quote | None = None
    synchronized: bool = True
    foreign_activity: bool = False
    continuity: bool = True
    session_open: bool = True
    target_price_valid: bool = True
    held_flat_evidence: bool = False
    quote_history: tuple[tuple[datetime, Quote | None, Quote | None], ...] = ()

    def confirmed_mayday(self, entry_credit):
        threshold = decimal(entry_credit) * D("1.65")
        call, put = self.call_quote, self.put_quote
        if not (call and put and call.valid(self.now) and put.valid(self.now)
                and call.ask + put.ask >= threshold):
            return None
        latest_ask_at = max(call.ask_at, put.ask_at)
        next_observed_at = self.now
        for observed_at, old_call, old_put in reversed(self.quote_history):
            # Walk the contiguous crossing. A below-threshold quote or a
            # gap in fresh quotes ends the confirmation window.
            if (observed_at > next_observed_at
                    or not (old_call and old_put and old_call.valid(observed_at)
                            and old_put.valid(observed_at) and old_call.valid(next_observed_at)
                            and old_put.valid(next_observed_at))
                    or old_call.ask + old_put.ask < threshold):
                break
            if (latest_ask_at - observed_at >= MAYDAY_CONFIRMATION
                    and old_call.ask_at < call.ask_at and old_put.ask_at < put.ask_at):
                return {
                    "threshold": str(threshold),
                    "crossing_observed_at": observed_at.isoformat(),
                    "confirmed_ask_at": latest_ask_at.isoformat(),
                    "call_ask_at": call.ask_at.isoformat(),
                    "put_ask_at": put.ask_at.isoformat(),
                    "call_bid": str(call.bid),
                    "call_ask": str(call.ask),
                    "put_bid": str(put.bid),
                    "put_ask": str(put.ask),
                }
            next_observed_at = observed_at
        return None

@dataclass(frozen=True)
class Command:
    kind: str
    ref: str
    action: str = ""
    quantity: int = 0
    order_type: str = ""
    price: str | None = None
    reason: str = ""

class Engine:
    """One process, one session. Caller must durably save state BEFORE effects.

    Submitted-but-missing orders are ambiguous, never retried blindly.
    All exits share one cancel/confirm/reconcile state machine.
    """
    def __init__(self, plan, state=None):
        self.plan = plan
        self.state = state if state is not None else {
            "session": plan.session, "started": False, "done": False,
            "target_ref": None, "close_refs": [], "reason": None,
            "entry_limit": str(plan.entry_limit), "blocked": None}
        if (self.state["session"] != plan.session or
                self.state["entry_limit"] != str(plan.entry_limit)):
            raise ValueError("Journal/plan mismatch")
        self.prefix = "ESSTR:" + plan.session
        self.entry_ref = self.prefix + ":ENTRY"
        self.addon_ref = self.prefix + ":ENTRY:ADDON"
        self.initial_target_ref = self.prefix + ":TARGET"
        if self.state.get("addon_ref") not in (None, self.addon_ref):
            raise ValueError("Invalid owner add-on reference")
        if self.state.get("retired_target_ref") not in (None, self.initial_target_ref):
            raise ValueError("Invalid retired target reference")

    def entry_orders(self, orders):
        refs = [self.entry_ref]
        if self.state.get("addon_ref"):
            refs.append(self.addon_ref)
        return [orders.get(ref) for ref in refs]

    def entry_summary(self, orders):
        entries = self.entry_orders(orders)
        if any(entry is None for entry in entries):
            return None
        filled = sum(entry.filled for entry in entries)
        average = sum((entry.filled * entry.average for entry in entries), D("0")) / filled if filled else D("0")
        terminal = all(entry.status in TERMINAL for entry in entries)
        proven = all(entry.proven and entry.filled >= 0 for entry in entries) and 0 <= filled <= 10
        return Order(self.entry_ref, "Filled" if terminal else "Submitted", filled, average, proven)

    def block(self, reason):
        self.state["blocked"] = reason
        return []

    def exit_orders(self, orders):
        refs = (self.state.get("retired_target_ref"), self.state["target_ref"], *self.state["close_refs"])
        return [orders.get(ref) for ref in refs if ref]

    def owner_addon(self, snap, entry, ask):
        """Cancel the exact old target before submitting an explicitly requested remainder."""
        s = self.state
        request = s["owner_addon_request"]
        target = snap.orders.get(s["target_ref"])
        quantity = request["quantity"]
        if (s.get("addon_ref") or s.get("retired_target_ref") or s["close_refs"]
                or not target or target.ref != self.initial_target_ref or entry.status not in TERMINAL
                or not isinstance(quantity, int) or not 0 < quantity < 10 or entry.filled + quantity != 10):
            return self.block("OWNER_ADDON_STATE_MISMATCH")
        expired = snap.now >= datetime.fromisoformat(request["expires_at"])
        eligible = (not expired and not s["reason"] and not target.filled and snap.session_open
                    and snap.target_price_valid and ask is not None
                    and target_price(entry.average) < ask < entry.average * D("1.65"))
        if target.status not in TERMINAL:
            if eligible and target.status != "PendingCancel":
                request["cancel_requested"] = True
                return [Command("CANCEL", target.ref)]
            if not request.get("cancel_requested") and (expired or target.filled or s["reason"]):
                s.pop("owner_addon_request")
                s["owner_addon_outcome"] = "SKIPPED"
            return None
        s.pop("owner_addon_request")
        s["owner_addon_outcome"] = "SKIPPED"
        if request.get("cancel_requested") and target.status in ("Cancelled", "ApiCancelled"):
            s.update(retired_target_ref=target.ref, target_ref=None)
            if eligible:
                s.update(addon_ref=self.addon_ref, owner_addon_outcome="RESERVED")
                return [Command("SUBMIT", self.addon_ref, "SELL", quantity, "LMT",
                                str(self.plan.entry_limit), "OWNER_ADDON")]
        return None

    def reconcile_held_flat(self, snap):
        """Close the journal without broker effects only after a proven full exit."""
        state = self.state
        entry = self.entry_summary(snap.orders)
        exits = self.exit_orders(snap.orders)
        if (not state["started"] or not snap.held_flat_evidence
                or snap.call_position or snap.put_position
                or not entry or not entry.proven or entry.status not in TERMINAL
                or not entry.filled or not exits
                or any(not order or not order.proven or order.status not in TERMINAL
                       or order.filled < 0 for order in exits)
                or sum(order.filled for order in exits) != entry.filled):
            return self.block("FOREIGN_ACTIVITY")
        state.update(done=True, outcome=state["reason"] or "TARGET", blocked=None,
                     foreign_flat_reconciled=True)
        return []

    def step(self, snap):
        self.plan.validate(snap.now)
        s = self.state
        if s["done"]:
            return []
        if not snap.synchronized or not snap.continuity:
            return self.block("BROKER_OR_CONTINUITY_UNPROVEN")
        if snap.foreign_activity:
            return self.reconcile_held_flat(snap)
        s["blocked"] = None
        if not s["started"]:
            if snap.now < self.plan.entry_at:
                return []
            if snap.now >= self.plan.entry_at + timedelta(seconds=60):
                s["done"] = True
                s["outcome"] = "MISSED_ENTRY"
                return []
            if not snap.session_open:
                return self.block("SESSION_CLOSED")
            if snap.call_position or snap.put_position or snap.orders:
                return self.block("CONTRACTS_NOT_EXCLUSIVE")
            s["started"] = True
            return [Command("SUBMIT", self.entry_ref, "SELL", 10, "LMT",
                            str(self.plan.entry_limit), "ENTRY")]
        entry = self.entry_summary(snap.orders)
        if entry is None:
            return self.block("ENTRY_ACK_UNKNOWN")
        if not entry.proven or not 0 <= entry.filled <= 10:
            return self.block("ENTRY_EXECUTIONS_UNPROVEN")
        exits = self.exit_orders(snap.orders)
        if any(o is None or not o.proven or o.filled < 0 for o in exits):
            return self.block("EXIT_ACK_OR_EXECUTIONS_UNKNOWN")
        closed = sum(o.filled for o in exits)
        remaining = entry.filled - closed
        if (remaining < 0 or snap.call_position != -remaining
                or snap.put_position != -remaining):
            return self.block("POSITION_EXECUTION_MISMATCH")
        if entry.filled and decimal(entry.average) <= 0:
            return self.block("ENTRY_CREDIT_UNPROVEN")
        if snap.now >= self.plan.close_at:
            s["reason"] = s["reason"] or "EOD_1555_ET"
        quotes = (snap.call_quote, snap.put_quote)
        if remaining and not s["reason"]:
            confirmation = snap.confirmed_mayday(entry.average)
            if confirmation:
                s.update(reason="MAYDAY", mayday_confirmation=confirmation)
        ask = sum(decimal(q.ask) for q in quotes) if all(q and q.valid(snap.now) for q in quotes) else None
        if s.get("owner_addon_request"):
            commands = self.owner_addon(snap, entry, ask)
            if commands is not None:
                return commands
        # Keep the original limit after partial fills. Once an exit is due,
        # confirm cancellation of the remainder before covering proved fills.
        if (entry.status not in TERMINAL and remaining and ask is not None
                and ask <= target_price(entry.average)):
            s["entry_exit_pending"] = True
        cancel = []
        for order in self.entry_orders(snap.orders):
            if order.status not in TERMINAL and (s["reason"] or s.get("entry_exit_pending")):
                cancel.append(Command("CANCEL", order.ref))
        if s["reason"] and s["target_ref"]:
            target = snap.orders[s["target_ref"]]
            if target.status not in TERMINAL:
                cancel.append(Command("CANCEL", target.ref))
        if cancel:
            return cancel
        if entry.status not in TERMINAL:
            return []  # unchanged initial limit can wait until 15:55
        if not remaining:
            s["done"] = True
            s["outcome"] = s["reason"] or ("TARGET" if closed else "NO_FILL")
            return []
        if not s["reason"]:
            if not snap.target_price_valid:
                s['reason'] = 'TARGET_TICK_INVALID'
                # A working target must still be canceled and confirmed on a
                # subsequent pass before a close can be reserved.
                if s['target_ref'] and snap.orders[s['target_ref']].status not in TERMINAL:
                    return [Command('CANCEL', s['target_ref'])]
            elif s["target_ref"] is None:
                ref = self.initial_target_ref
                if s.get("retired_target_ref"):
                    ref += ":REPLACEMENT"
                s["target_ref"] = ref
                return [Command("SUBMIT", ref, "BUY", remaining, "LMT",
                                str(target_price(entry.average)), "TARGET")]
            elif snap.orders[s["target_ref"]].status in TERMINAL:
                # Rejected/canceled target: flatten owned residual, never leave
                # it silently unprotected and never re-enter.
                s["reason"] = "TARGET_TERMINATED_WITH_POSITION"
            else:
                return []
        if not snap.session_open:
            return self.block("EXIT_SESSION_CLOSED")
        if s["close_refs"]:
            close = snap.orders[s["close_refs"][-1]]
            if close.status not in TERMINAL:
                return []
        if len(s["close_refs"]) >= 3:
            return self.block("CLOSE_REPLACEMENTS_EXHAUSTED")
        ref = self.prefix + ":CLOSE:" + str(len(s["close_refs"]) + 1)
        s["close_refs"].append(ref)
        return [Command("SUBMIT", ref, "BUY", remaining, "MKT",
                        reason=s["reason"])]
