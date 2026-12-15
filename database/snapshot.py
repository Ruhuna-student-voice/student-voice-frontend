"""Generate a schema-only SQLite snapshot from a fresh Laravel migration."""
from pathlib import Path
import os
import sqlite3
import subprocess
import sys
import tempfile

backend = Path(sys.argv[1]).resolve()
with tempfile.TemporaryDirectory() as folder:
    path = Path(folder) / 'fresh.sqlite'
    path.touch()
    env = dict(os.environ, APP_ENV='testing', DB_CONNECTION='sqlite',
               DB_DATABASE=str(path), DB_URL='', CACHE_STORE='array')
    subprocess.run(['php', 'artisan', 'migrate', '--force'], cwd=backend, env=env, check=True)
    db = sqlite3.connect(path)
    ddl = [line for line in db.iterdump()
           if not line.startswith('INSERT') or line.startswith('INSERT INTO "migrations"')]
    Path(__file__).with_name('schema.sql').write_text('PRAGMA foreign_keys = ON;\n'+'\n'.join(ddl)+'\n')
