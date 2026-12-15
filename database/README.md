# Student Voice database

Use the [integrated local deployment](../backend/LOCAL.md). Laravel migrations own the schema. Both students and staff use the complaints table, linked to students by numeric ID. Staff conversations use staff_messages. Case history stores public updates and private reasons in separate fields.

The root schema.sql is an empty SQLite snapshot with the migration ledger. Rebuild it from a fresh backend checkout with installed Composer dependencies and no cached configuration using `python3 snapshot.py ../backend`. Use Laravel migrations for upgrades.

## Earlier demo

The legacy directory contains the original demo schema and sample student and case SQL. It excludes the old staff login and database binary. They use a different data model. Keep the original database separate.

To test a conversion, use a copy of a migrated SQLite database seeded with CommitteeSeeder. Run the following from this directory.

```sh
python3 import_legacy.py /path/to/legacy.db /path/to/copy.sqlite --academic-type complaint
```

Academic cases need an explicit classification. Choose complaint or grievance. The importer copies students and cases in one transaction, retaining references. It stops on unknown categories, conflicting email ownership or duplicate case references. It skips old staff passwords, verification sessions and static guidelines. The local deployment creates a fictional student with the same registration number as the legacy sample and a different email, so use a separate target without that test account.
