<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Student Voice Report</title>
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 12px; color: #333; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        .ref { color: #555; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }
        th { background: #f3e8ff; color: #6b21a8; font-weight: bold; }
    </style>
</head>
<body>
    <h1>Student Voice - Case Report</h1>
    <div class="ref">Generated on: {{ date('Y-m-d H:i') }}</div>

    <table>
        <thead>
            <tr>
                <th>Reference</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Date</th>
            </tr>
        </thead>
        <tbody>
            @foreach($cases as $case)
            <tr>
                <td>{{ $case->reference }}</td>
                <td>{{ $case->subject }}</td>
                <td>{{ ucfirst($case->type) }}</td>
                <td>{{ $case->priority }}</td>
                <td>{{ $case->status }}</td>
                <td>{{ \Carbon\Carbon::parse($case->created_at)->format('M d, Y') }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
</body>
</html>