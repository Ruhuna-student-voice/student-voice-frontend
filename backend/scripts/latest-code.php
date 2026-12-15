<?php

// For the isolated, log-only local deployment. Never serve this script over HTTP.
if (PHP_SAPI !== 'cli') {
    exit(1);
}
$log = dirname(__DIR__).'/storage/logs/laravel.log';
if (is_file($log)) {
    $handle = fopen($log, 'rb');
    while (($line = fgets($handle)) !== false) {
        if (preg_match('/Your Student Voice verification code is (\d{6})\./', $line, $matches)) {
            $latest = $matches[1];
        }
    }
}
echo ($latest ?? 'Request a code first.').PHP_EOL;
