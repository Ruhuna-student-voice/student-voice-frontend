<?php

namespace App\Support;

use BaconQrCode\Common\ErrorCorrectionLevel;
use BaconQrCode\Renderer\Image\SvgImageBackEnd;
use BaconQrCode\Renderer\ImageRenderer;
use BaconQrCode\Renderer\RendererStyle\RendererStyle;
use BaconQrCode\Writer;

final class ReceiptTracking
{
    public static function url(string $reference): string
    {
        $page = config('app.tracking_page_url') ?: rtrim(config('app.url'), '/').'/track';

        // Keep the reference out of HTTP request logs, including on hash routers.
        $separator = str_contains($page, '#') ? '?' : '#';

        return $page.$separator.'reference='.rawurlencode($reference);
    }

    public static function qr(string $url): string
    {
        $writer = new Writer(new ImageRenderer(new RendererStyle(320, 4), new SvgImageBackEnd()));
        $svg = $writer->writeString($url, ecLevel: ErrorCorrectionLevel::M());

        return 'data:image/svg+xml;base64,'.base64_encode($svg);
    }
}
