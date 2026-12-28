<?php

namespace Tests\Feature;

use App\Support\ReceiptTracking;
use Tests\TestCase;

class ReceiptTrackingTest extends TestCase
{
    public function test_receipts_link_to_tracking_with_only_the_reference_in_the_fragment(): void
    {
        config(['app.url' => 'https://voice.example.test/', 'app.tracking_page_url' => null]);

        foreach (['FOS-C-2026-0012', 'FOS-G-2026-10001'] as $reference) {
            $url = ReceiptTracking::url($reference);
            $this->assertSame('https://voice.example.test/track#reference='.$reference, $url);
            $this->assertStringStartsWith('data:image/svg+xml;base64,', ReceiptTracking::qr($url));
        }
    }

    public function test_separate_hash_router_frontend(): void
    {
        config(['app.tracking_page_url' => 'https://web.example.test/voice/#/track']);
        $this->assertSame(
            'https://web.example.test/voice/#/track?reference=FOS-G-2026-0001',
            ReceiptTracking::url('FOS-G-2026-0001')
        );
    }
}
