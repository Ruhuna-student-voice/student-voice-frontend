import { useEffect, useState } from 'react';
import { Button, Heading } from '../components/UI';
import { roles } from '../data';
import { api } from '../api';
import { demoReport, downloadDemoReport } from '../demo/api';

const pad = n => String(n).padStart(2, '0');

const generated = iso =>
    new Date(iso).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

export default function Reports({ dean = false, registrar = false }) {
    const [from, setFrom] = useState(''),
        [to, setTo] = useState(''),
        [applied, setApplied] = useState({ from: '', to: '' }),
        [report, setReport] = useState(null),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(null),
        [downloading, setDownloading] = useState(false),
        [downloadError, setDownloadError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        const request = registrar
            ? Promise.resolve({ data: demoReport('registrar', applied) })
            : api.report(dean, applied);
        request
            .then(r => {
                if (!cancelled) setReport(r.data);
            })
            .catch(e => {
                if (!cancelled) setError(Object.values(e.errors || {}).flat()[0] || e.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [dean, registrar, applied]);

    const load = params => {
        setLoading(true);
        setError(null);
        setApplied(params);
    };

    const generate = e => {
        e.preventDefault();

        if (from && to && to < from) {
            setError('The "To" date must be on or after the "From" date.');
            return;
        }

        load({ from, to });
    };

    const clear = () => {
        setFrom('');
        setTo('');
        load({ from: '', to: '' });
    };

    const download = async () => {
        setDownloading(true);
        setDownloadError(null);

        try {
            if (registrar) downloadDemoReport('registrar', applied);
            else await api.downloadReport(dean, applied);
        } catch (e) {
            setDownloadError(Object.values(e.errors || {}).flat()[0] || e.message);
        } finally {
            setDownloading(false);
        }
    };

    const field = 'mt-[6px] block w-full rounded-lg border border-line bg-white px-[14px] py-[14px] text-sm font-normal text-ink';

    return <>
        <Heading
            role={registrar ? 'Admission Registrar' : dean ? roles.dean : roles.proctor}
            title="Reports"
            description="Create a report of your cases and download it as a PDF."
        />

        <form
            onSubmit={generate}
            className="rounded-lg bg-white p-6"
        >
            <h2 className="text-xl font-bold">Report period</h2>
            <p className="mt-1 text-muted">
                Summary figures show the current totals. The tables list only the cases updated
                in the chosen period. Leave both dates empty to include everything.
            </p>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block text-[13px] font-semibold">
                    From
                    <input
                        type="date"
                        name="from"
                        value={from}
                        onChange={e => setFrom(e.target.value)}
                        className={field}
                    />
                </label>

                <label className="block text-[13px] font-semibold">
                    To
                    <input
                        type="date"
                        name="to"
                        value={to}
                        min={from || undefined}
                        onChange={e => setTo(e.target.value)}
                        className={field}
                    />
                </label>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
                <Button type="submit" disabled={loading}>
                    {loading ? 'Generating…' : 'Generate report'}
                </Button>

                <Button type="button" secondary onClick={clear} disabled={loading}>
                    Clear dates
                </Button>

                <Button
                    type="button"
                    secondary
                    onClick={download}
                    disabled={loading || downloading || !report}
                >
                    {downloading ? 'Preparing PDF…' : 'Download PDF'}
                </Button>
            </div>

            <p className="mt-3 text-xs text-muted">
                The PDF includes the summary and cases for the selected period.
            </p>

            {downloadError &&
                <p role="alert" className="mt-3 rounded-lg bg-[#fbeaea] p-3 text-[#b04747]">
                    {downloadError}
                </p>
            }
        </form>

        {error &&
            <p role="alert" className="mt-6 rounded-lg bg-[#fbeaea] p-4 text-[#b04747]">{error}</p>
        }

        {!report && loading && <p className="mt-6 text-muted">Generating report…</p>}

        {report &&
            <section
                aria-label="Report preview"
                className={`mt-6 rounded-lg bg-white p-6 ${loading ? 'opacity-60' : ''}`}
            >
                <p className="text-[11px] font-bold text-muted">
                    STUDENT VOICE · FACULTY OF SCIENCE · UNIVERSITY OF RUHUNA
                </p>
                <h2 className="mt-1 text-2xl font-bold text-primary">{report.title}</h2>

                <dl className="mt-3 space-y-1 text-muted">
                    <div><dt className="inline font-semibold text-ink">Prepared for: </dt><dd className="inline">{report.role}</dd></div>
                    <div><dt className="inline font-semibold text-ink">Period: </dt><dd className="inline">{report.period.label}</dd></div>
                    <div><dt className="inline font-semibold text-ink">Generated: </dt><dd className="inline">{generated(report.generated_at)}</dd></div>
                </dl>

                <h3 className="mt-6 text-[17px] font-bold">Summary (current totals)</h3>
                <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {report.stats.map(s =>
                        <div key={s.key} className="rounded-lg bg-soft px-4 py-3">
                            <p className="text-[26px] font-bold text-primary">{pad(s.value)}</p>
                            <p className="text-xs font-medium text-muted">{s.label}</p>
                        </div>
                    )}
                </div>

                {report.sections.map(section =>
                    <div key={section.title} className="mt-6">
                        <h3 className="text-[17px] font-bold">
                            {section.title} ({section.total})
                        </h3>

                        {section.rows.length === 0
                            ? <p className="mt-2 text-muted">{section.empty}</p>
                            : <div className="mt-2 overflow-x-auto">
                                <table className="w-full min-w-[560px] text-left">
                                    <thead className="text-[11px] text-muted">
                                        <tr>
                                            {section.columns.map(c =>
                                                <th key={c} className="border-b border-line pb-2 pr-3 font-bold uppercase">
                                                    {c}
                                                </th>
                                            )}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {section.rows.map((row, i) =>
                                            <tr key={i} className="border-b border-line last:border-0">
                                                {row.map((cell, j) =>
                                                    <td
                                                        key={j}
                                                        className={`py-3 pr-3 align-top ${j === 0 ? 'whitespace-nowrap font-bold text-primary' : ''}`}
                                                    >
                                                        {cell}
                                                    </td>
                                                )}
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        }

                        {section.note && <p className="mt-2 text-xs text-muted">{section.note}</p>}
                    </div>
                )}
            </section>
        }
    </>;
}
