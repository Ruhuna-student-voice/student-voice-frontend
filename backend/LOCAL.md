# Student Voice local deployment

Use fictional data. The local mailer writes codes, notifications and attachments to the Laravel log. The app binds to the computer running PHP. It needs PHP 8.2 or newer with SQLite, mbstring, fileinfo, DOM and the Laravel extensions, Composer 2, Node 22.12 or newer and npm. Use a POSIX shell. The tested setup used PHP 8.5.

## Install and run

From a fresh directory run

```sh
git clone https://github.com/Ruhuna-student-voice/student-voice-frontend.git
cd student-voice-frontend
npm run setup:local
npm run start:local
```

Open http://127.0.0.1:3000 on that computer. To use a different port, run `PORT=3100 npm run start:local`. The frontend and API share one origin. To rebuild after frontend edits, run `sh backend/scripts/build-ui.sh`. The server reads the new files on the next reload.

Run commands from the repository root. The setup script uses the backend migrations to create `backend/database/student-voice-local.sqlite`. It keeps existing records on subsequent runs. No separate database download is needed. Use a fresh checkout without cached configuration or external database environment variables.

## Try the workflows

1. Choose **Submit a case**. Enter Test Student, SC/2023/12345, student@example.test and 0712345678. Send a verification code.
2. In a second terminal run `php backend/scripts/latest-code.php`. Enter the six digits within 10 minutes. Use the newest code after a resend.
3. Submit a complaint or grievance. Save the reference. **Track a case** sends a separate code to the same local log. Tracking access expires after 30 minutes. Close the case view to revoke it immediately.
4. Run `cat backend/storage/app/local-staff.txt` to see this installation's generated test logins. Keep the file private. Use a separate browser context for each staff account.
5. Sign in as dcsc for complaints or chairperson for grievances. Open a case, assign a Deputy Proctor, review evidence, add a private note or send a student update. An escalation requires a reason. The Dean can record an outcome on an escalated or reopened case. The Deputy Proctor sees assigned cases.
6. Refresh the student tracking page to see updates. A resolved case accepts feedback and a reopening request. Use Messages, Reports and My profile in each staff portal.

The test mailbox is `backend/storage/logs/laravel.log`. It contains sensitive material even during development. Keep it, the credentials file, private evidence, SQLite files and .env out of version control.

## Verification

Run `npm run test:backend` for the in-memory SQLite suite. It includes OTP expiry, tracking isolation, private evidence, status changes, reports, messaging, profile edits and role restrictions. Run `npm run lint` and `npm run build` at the repository root.

For local use only. Real delivery requires a configured mail transport, verified sender and committee addresses. The local scripts intentionally use log mail, fictional accounts and the PHP development server.

## Receipt tracking links

Set APP_URL to the public HTTPS origin serving the web app. For a separate
frontend set TRACKING_PAGE_URL to its full tracking page URL, for example
`https://students.example.edu/track` or `https://example.edu/voice/#/track`
for a hash router. Use a fixed trusted URL without query parameters. Refresh
Laravel's configuration cache after changes. A phone cannot reach a developer's
loopback address. Use a reachable test frontend when testing with a phone.

QR codes are generated locally with PHP XMLWriter. The link places only the
case reference in the URL fragment. Scanning should prefill the reference
without sending an email or showing the case. Test both submission types with
fictional data and confirm that email verification is still required.
