"""Copy legacy cases and students into a seeded, migrated local SQLite database."""
import argparse
import sqlite3
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path)
parser.add_argument('target', type=Path)
parser.add_argument('--academic-type', choices=('complaint','grievance'), required=True)
args = parser.parse_args()
src = sqlite3.connect(args.source.resolve().as_uri()+'?mode=ro', uri=True)
src.row_factory = sqlite3.Row
db = sqlite3.connect(args.target.resolve().as_uri()+'?mode=rw', uri=True)
db.execute('PRAGMA foreign_keys=ON')
with db:
    ids = {}
    for s in src.execute('SELECT * FROM students'):
        reg = s['registration_number']
        prior = db.execute('SELECT id,email FROM students WHERE reg_no=?',(reg,)).fetchone()
        if prior and prior[1] != s['email']:
            raise ValueError('Registration already belongs to a different address. No changes applied.')
        ids[s['id']] = prior[0] if prior else db.execute(
            'INSERT INTO students(reg_no,full_name,email,phone,created_at,updated_at) VALUES(?,?,?,?,?,?)',
            (reg,s['full_name'],s['email'],s['contact_number'],s['created_at'],s['updated_at'])).lastrowid
    for c in src.execute('SELECT * FROM cases'):
        kind = {'academic':args.academic_type,'complaint':'complaint','grievance':'grievance'}[c['category'].lower()]
        committee, = db.execute('SELECT id FROM committees WHERE type=?',(kind,)).fetchone()
        db.execute('''INSERT INTO complaints(reference,student_id,type,committee_id,subject,description,status,created_at,updated_at)
                      VALUES(?,?,?,?,?,?,?,?,?)''',
                   (c['case_reference'],ids[c['student_id']],kind,committee,c['title'],c['description'],
                    c['status'].capitalize(),c['created_at'],c['updated_at']))
    if db.execute('PRAGMA foreign_key_check').fetchone():
        raise ValueError('Foreign key mismatch')
print('Import complete')
