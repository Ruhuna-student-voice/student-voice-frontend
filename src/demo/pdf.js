const escapeText = value => String(value).replace(/[^\x20-\x7e]/g, ' ').replace(/[\\()]/g, '\\$&');

export function demoPdf(lines) {
    const pages = [];
    for (let offset = 0; offset < lines.length; offset += 40) pages.push(lines.slice(offset, offset + 40));

    const pageIds = pages.map((_, index) => 4 + index * 2);
    const objects = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
    ];

    pages.forEach((page, index) => {
        const stream = [
            'BT /F1 12 Tf 50 780 Td 17 TL',
            ...page.map(line => `(${escapeText(line)}) Tj T*`),
            'ET',
        ].join('\n');
        objects.push(
            `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${pageIds[index] + 1} 0 R >>`,
            `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
        );
    });

    let pdf = '%PDF-1.4\n';
    const offsets = objects.map((object, index) => {
        const offset = pdf.length;
        pdf += `${index + 1} 0 obj\n${object}\nendobj\n`;
        return offset;
    });

    const xref = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    pdf += offsets.map(offset => `${String(offset).padStart(10, '0')} 00000 n \n`).join('');
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    return new Blob([pdf], { type: 'application/pdf' });
}

export function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sampleEvidence() {
    return new File([
        demoPdf(['Student Voice - demonstration evidence', '', 'Practical timetable', 'Monday, 10:00 AM - Computing laboratory', 'Thursday, 2:00 PM - Computing laboratory']),
    ], 'practical-timetable.pdf', { type: 'application/pdf' });
}
