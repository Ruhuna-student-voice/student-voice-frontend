"""Compare the tracked, empty snapshot to the local Laravel SQLite schema."""
from pathlib import Path
import sqlite3


def schema(db):
    if db.execute('PRAGMA integrity_check').fetchone() != ('ok',):
        raise SystemExit('SQLite integrity check failed')
    if db.execute('PRAGMA foreign_key_check').fetchone():
        raise SystemExit('SQLite foreign key violation')
    objects = db.execute("""
        SELECT type, name, sql FROM sqlite_master
        WHERE name NOT LIKE 'sqlite_%' AND sql IS NOT NULL
    """)
    return {(kind, name): sql for kind, name, sql in objects}


directory = Path(__file__).resolve().parent
path = directory.parent / 'backend/database/student-voice-local.sqlite'
live = sqlite3.connect(path.as_uri() + '?mode=ro', uri=True)
snapshot = sqlite3.connect(':memory:')
snapshot.executescript((directory / 'schema.sql').read_text())
actual, expected = schema(live), schema(snapshot)
changed = sorted(name for name in actual.keys() | expected.keys()
                 if actual.get(name) != expected.get(name))
if changed:
    raise SystemExit(f'Schema mismatch: {changed}')
query = 'SELECT migration FROM migrations ORDER BY migration'
if live.execute(query).fetchall() != snapshot.execute(query).fetchall():
    raise SystemExit('The migration lists differ')
print(f'SQLite schema verified ({len(actual)} tables and indexes)')
