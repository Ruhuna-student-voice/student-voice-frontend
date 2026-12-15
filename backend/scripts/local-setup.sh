#!/bin/sh
# Run only in a local working copy. No account passwords are committed.
set -eu
umask 077
cd "$(dirname "$0")/.."
if [ ! -f .env ]; then
    cp .env.example .env
fi
if ! grep -qx 'APP_ENV=local' .env || ! grep -qx 'MAIL_MAILER=log' .env || ! grep -qx 'DB_CONNECTION=sqlite' .env; then
    echo 'Use a local checkout with SQLite and the log mailer.' >&2
    exit 1
fi
composer install --no-interaction --prefer-dist
if grep -qx 'APP_KEY=' .env; then php artisan key:generate; fi
touch database/student-voice-local.sqlite
export APP_ENV=local DB_CONNECTION=sqlite DB_DATABASE="$PWD/database/student-voice-local.sqlite" MAIL_MAILER=log
php artisan migrate --force
php artisan db:seed --class=CommitteeSeeder
php artisan student-voice:local
sh scripts/build-ui.sh
echo 'From the repository root, run npm run start:local'
