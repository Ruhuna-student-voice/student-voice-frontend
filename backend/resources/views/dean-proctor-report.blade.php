<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>{{ $report['title'] }}</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 10pt; color: #222; }
        table { border-collapse: collapse; width: 100%; }
        td, th { border: 1px solid #ccc; padding: 6px; text-align: left; }
        thead { display: table-header-group; }
    </style>
</head>
<body>
    <h1>{{ $report['title'] }}</h1>
    <p>{{ $report['role'] }} · {{ $report['period']['label'] }}</p>
    <ul>
        @foreach ($report['stats'] as $stat)
            <li>{{ $stat['label'] }} · {{ $stat['value'] }}</li>
        @endforeach
    </ul>
    @foreach ($report['sections'] as $section)
        <h2>{{ $section['title'] }} ({{ $section['total'] }})</h2>
        @if ($section['rows']->isEmpty())
            <p>{{ $section['empty'] }}</p>
        @else
            <table>
                <thead><tr>@foreach ($section['columns'] as $column)<th>{{ $column }}</th>@endforeach</tr></thead>
                <tbody>
                    @foreach ($section['rows'] as $row)
                        <tr>@foreach ($row as $cell)<td>{{ $cell }}</td>@endforeach</tr>
                    @endforeach
                </tbody>
            </table>
        @endif
        @if ($section['note'])<p>{{ $section['note'] }}</p>@endif
    @endforeach
</body>
</html>
