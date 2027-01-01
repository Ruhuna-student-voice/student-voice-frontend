<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;

final class OfficerSummary
{
    /** Call only after the officer's access to this case has been verified. */
    public function forDescription(string $description): ?array
    {
        $url = config('services.student_voice_ai.url');
        $token = config('services.student_voice_ai.token');

        if (! $url || ! $token || mb_strlen(trim($description)) < 1200) {
            return null;
        }

        try {
            $response = Http::acceptJson()->withToken($token)
                ->withoutRedirecting()->connectTimeout(1)->timeout(2)
                ->post(rtrim($url, '/').'/api/v1/summarize', ['description' => $description]);
        } catch (ConnectionException) {
            return null;
        }

        if (! $response->ok()) {
            return null;
        }

        $bullets = $response->json('bullets');
        if (! is_array($bullets) || ! array_is_list($bullets) || count($bullets) !== 3) {
            return null;
        }

        foreach ($bullets as $bullet) {
            if (! is_string($bullet) || trim($bullet) === '' || mb_strlen($bullet) > 240) {
                return null;
            }
        }

        return $bullets;
    }
}
