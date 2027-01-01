<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: DejaVu Sans, sans-serif; font-size: 13px; color: #222; }
        h1 { font-size: 20px; margin-bottom: 4px; }
        .ref { color: #555; margin-bottom: 20px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
        td, th { border: 1px solid #ccc; padding: 8px; text-align: left; vertical-align: top; }
        th { background: #f2f2f2; width: 28%; }
        .desc { white-space: pre-wrap; }
    </style>
</head>
<body>
    <img src="{{ $qr }}" width="145" height="145">
    <p>Scan to track your case. Email verification required.</p>
    <h1>{{ ucfirst($complaint->type) }} Submission Receipt</h1>
    <div class="ref">Reference: <strong>{{ $complaint->reference }}</strong></div>

    <table>
        <tr><th>Student</th><td>{{ $student->full_name }} ({{ $student->reg_no }})</td></tr>
        <tr><th>Type</th><td>{{ ucfirst($complaint->type) }}</td></tr>
        <tr><th>Committee</th><td>{{ $committee->name }}</td></tr>
        <tr><th>Submitted on</th><td>{{ $complaint->created_at->format('Y-m-d H:i') }}</td></tr>
        <tr><th>Subject</th><td>{{ $complaint->subject }}</td></tr>
        <tr><th>Description</th><td class="desc">{{ $complaint->description }}</td></tr>
        <tr>
            <th>Evidence</th>
            <td>
                @forelse ($complaint->files as $file)
                    {{ $file->original_name }} ({{ number_format($file->size / 1024, 1) }} KB)<br>
                @empty
                    No evidence attached
                @endforelse
            </td>
        </tr>
    </table>
</body>
</html>