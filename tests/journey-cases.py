"""Check consumer evidence with synthetic JSON messages, a list and SQLite."""
import json
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

OLD = {"id": "A", "units": 2}
NEW = {"id": "B", "units": 3, "ref": "PO-17"}
EXPECTED = [("A", 2, None), ("B", 3, "PO-17")]


def checkout(order, queue, case):
    event = order.copy()
    if case == "producer drops reference":
        event.pop("ref", None)
    if case != "event publishing off":
        queue.append(json.dumps(event))
    return 200, order.copy()


def deliver(filename, event, case):
    data = json.loads(event)
    if case == "reader rejects older order" and "ref" not in data:
        return
    reference = None if case == "consumer drops reference" else data.get("ref")
    with closing(sqlite3.connect(filename)) as db, db:
        if case != "duplicate after restart":
            if db.execute("select 1 from orders where id = ?", (data["id"],)).fetchone():
                return
        db.execute("insert into orders values (?,?,?)", (data["id"], data["units"], reference))


def observe(case, root):
    dbfile = root / "orders.db"
    with closing(sqlite3.connect(dbfile)) as db, db:
        db.execute("create table orders(id text, units integer, reference text)")
    queue = []
    replies = [checkout(o, queue, case) for o in (OLD, NEW)]
    api = replies == [(200, OLD), (200, NEW)]
    checks = {"response": api, "events": [json.loads(event) for event in queue]}
    if case == "consumer unavailable":
        checks["readback"] = "blocked"
        return checks
    # Close and reopen the connection for every delivery. Replay only B.
    for event in queue:
        deliver(dbfile, event, case)
    if len(queue) == 2:
        deliver(dbfile, queue[1], case)
    with closing(sqlite3.connect(dbfile)) as db:
        rows = db.execute("select id, units, reference from orders order by id").fetchall()
    checks["rows"] = rows
    checks["readback"] = "passed" if rows == EXPECTED else "failed"
    return checks


def main():
    # These are independent expectations for the seeded failures at each boundary.
    legacy, current = EXPECTED
    lost = [legacy, ("B", 3, None)]
    for case, events, rows in [
        ("reference", [OLD, NEW], EXPECTED),
        ("event publishing off", [], []),
        ("producer drops reference", [OLD, {"id": "B", "units": 3}], lost),
        ("consumer drops reference", [OLD, NEW], lost),
        ("reader rejects older order", [OLD, NEW], [current]),
        ("duplicate after restart", [OLD, NEW], [legacy, current, current]),
        ("consumer unavailable", [OLD, NEW], None),
    ]:
        with TemporaryDirectory() as temp:
            checks = observe(case, Path(temp))
            print(json.dumps(dict(case=case, observed=checks)))
            expected = "passed" if case == "reference" else "failed"
            if rows is None:
                expected = "blocked"
            if (not checks["response"] or checks["events"] != events
                    or checks.get("rows") != rows or checks["readback"] != expected):
                raise RuntimeError(case)


if __name__ == "__main__":
    main()
