# Ruhuna Student Voice AI Service

A Python 3.12 FastAPI service that selects **three short excerpts** from a
complaint for an authorized officer. It runs locally without a database, model
download, external AI provider or cross-case training. The web app must call
the service to display results. No live complaint records are included.

## Run and verify

Generate one service token, for example with `openssl rand -hex 32`. Supply it
to Laravel and the AI service through their secret stores. For local Compose
testing, copy `.env.example` to `.env` and set `AI_SERVICE_TOKEN` there. Keep it
out of source control and out of browser code.

```sh
docker compose up --build
# From another shell
curl -fsS http://127.0.0.1:8000/health
```

Compose listens on loopback. Change `AI_PORT` to override port 8000. Swagger
is available at `/docs`. Stop with `docker compose down`. For local Python
development, export `AI_SERVICE_TOKEN` in the shell before running Uvicorn.

```sh
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements-dev.txt
python -m pytest -q
python -m uvicorn app.main:app --no-access-log
```

## Officer summary API

`POST /api/v1/summarize` accepts `description` (1–20,000 characters) and an
optional `subject` (up to 255). Only send necessary text. No case ID, contact
fields, attachments or student credentials are required.

```sh
curl -fsS http://127.0.0.1:8000/api/v1/summarize \
  -H "Authorization: Bearer $AI_SERVICE_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"description":"The roof of our lecture hall is leaking. We reported this to the office last week. I could not attend practicals. Please repair the roof before the next lecture."}'
```

```json
{
  "bullets": [
    "The roof of our lecture hall is leaking.",
    "I could not attend practicals.",
    "Please repair the roof before the next lecture."
  ],
  "method": "extractive",
  "requires_review": true
}
```

A missing or incorrect bearer token returns 401. An unconfigured or short
server token (under 32 characters) returns 503. Invalid input or fewer than
three distinct usable excerpts returns 422. The caller should show the full
statement even if summarization fails.

## How selection works

`app/services/summarizer.py` splits the narrative into sentences and ranks
them with per-document TF-IDF and cosine similarity. It favors relevance to
the subject and the complaint as a whole. English cues give additional
weight to safety concerns, effects and requests. A diversity penalty reduces
repetition. The result preserves source order. Each excerpt is at most 240
characters. Ellipses indicate excerpts from longer sentences.

Excerpts may contain sensitive data and can omit context, negation or risks.
They are unverified student statements. Always read the original before
making decisions. This feature cannot assess urgency or replace incident
review. Testing uses synthetic English examples. Quality on real cases,
Sinhala and Tamil has not been validated.

## Connect the web app

The included [Laravel adapter](integrations/laravel/OfficerSummary.php)
automatically requests a summary on authorized case detail reads for
descriptions of 1,200 characters or longer. This is a configurable code
threshold since plain text has no fixed page length. No submission or
database change is required.

1. Copy the adapter into Laravel as `app/Services/OfficerSummary.php`.
   Add the following entry to the array in `config/services.php`, set both
   environment variables server-side and refresh the configuration cache.

   ```php
   'student_voice_ai' => [
       'url' => env('AI_SERVICE_URL'),
       'token' => env('AI_SERVICE_TOKEN'),
   ],
   ```

2. Use a private service origin such as `http://127.0.0.1:8000` for processes
   on the same host. For separate hosts, use trusted TLS and network access
   controls. Exclude the internal hostname from outbound proxies. Limit
   request sizes and rates at the gateway and disable request/response body
   logging, tracing and caching for both services.

3. In the officer case detail controller, after the authorized case lookup,
   include the following field beside the original description. Use the
   appropriate case variable for each controller. Do not include it in
   lists, public responses or student tracking.

   ```php
   'summary_bullets' => app(\App\Services\OfficerSummary::class)
       ->forDescription($c->description),
   ```

4. Render the optional field above the complete statement. React text nodes
   escape the student's words. Never inject the returned text as HTML.

   ```jsx
   {caseData.summary_bullets?.length === 3 && (
     <section aria-label="Officer summary">
       <h3>AI-selected excerpts</h3>
       <ul>{caseData.summary_bullets.map((line, i) => <li key={i}>{line}</li>)}</ul>
       <p>Read the complete statement before acting.</p>
     </section>
   )}
   ```

The adapter skips short descriptions and returns null for missing settings,
connection errors, timeouts, non-200 responses or invalid bullet lists.
Keep the original statement visible in all of these cases.
