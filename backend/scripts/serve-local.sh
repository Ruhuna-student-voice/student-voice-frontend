#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")/.."
test -f public/build/index.html && test -f database/student-voice-local.sqlite || {
    echo 'Run scripts/local-setup.sh first.' >&2
    exit 1
}
export APP_ENV=local APP_DEBUG=false DB_CONNECTION=sqlite DB_DATABASE="$PWD/database/student-voice-local.sqlite"
export MAIL_MAILER=log LOG_CHANNEL=single CACHE_STORE=database SESSION_DRIVER=file
export APP_URL="${APP_URL:-http://127.0.0.1:${PORT:-3000}}"
php artisan schedule:work &
scheduler=$!
trap 'kill "$scheduler" 2>/dev/null || true' EXIT
cd public
php -d upload_max_filesize=6M -d post_max_size=32M -S "127.0.0.1:${PORT:-3000}" ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php
