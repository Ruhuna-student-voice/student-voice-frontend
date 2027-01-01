import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Heading } from '../components/UI';
import { roles } from '../data';
import { api } from '../api';

const errorClass = 'rounded-lg bg-[#fbeaea] p-4 text-[#b04747]';
const linkClass = 'font-semibold text-primary underline underline-offset-2';

function CaseList({ dean, base }) {
    const [page, setPage] = useState(1);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let cancelled = false;
        api.assignedCases(dean, page)
            .then(data => { if (!cancelled) setResult(data); })
            .catch(err => { if (!cancelled) setError(err.message); });
        return () => { cancelled = true; };
    }, [dean, page]);

    const goTo = nextPage => {
        setResult(null);
        setError('');
        setPage(nextPage);
    };

    if (error) return <p role="alert" className={errorClass}>{error}</p>;
    if (!result) return <p role="status">Loading cases…</p>;
    if (!result.data.length && page === 1) return <p>No assigned cases yet.</p>;

    return (
        <section className="overflow-x-auto rounded-lg bg-white p-6">
            <table className="w-full text-left text-sm">
                <thead>
                    <tr className="border-b border-line">
                        <th scope="col" className="p-3">Case</th>
                        <th scope="col" className="p-3">Type</th>
                        <th scope="col" className="p-3">Status</th>
                        <th scope="col" className="p-3">Updated</th>
                    </tr>
                </thead>
                <tbody>
                    {result.data.map(item => (
                        <tr key={item.id} className="border-b border-line">
                            <td className="p-3">
                                <Link to={`${base}/${item.id}`} className={linkClass}>{item.reference} · {item.subject}</Link>
                            </td>
                            <td className="p-3">{item.type}</td>
                            <td className="p-3"><Badge>{item.status}</Badge></td>
                            <td className="p-3">{item.updated_label}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {(result.meta.last_page > 1 || page > 1) &&
                <nav aria-label="Case pages" className="mt-4 flex items-center gap-3">
                    <Button secondary disabled={page === 1} onClick={() => goTo(page - 1)}>Previous</Button>
                    <span>Page {result.meta.current_page} of {result.meta.last_page}</span>
                    <Button secondary disabled={page >= result.meta.last_page} onClick={() => goTo(page + 1)}>Next</Button>
                </nav>
            }
        </section>
    );
}

import {Insight} from '../Assist'
function CaseDetail({ dean, base, caseId }) {
    const [detail, setDetail] = useState(null);
    const [loadError, setLoadError] = useState('');
    const [comment, setComment] = useState('');
    const [saving, setSaving] = useState(false);
    const [saveError, setSaveError] = useState('');
    const [confirmation, setConfirmation] = useState('');

    useEffect(() => {
        let cancelled = false;
        api.caseDetail(dean, caseId)
            .then(result => { if (!cancelled) setDetail(result.data); })
            .catch(err => { if (!cancelled) setLoadError(err.message); });
        return () => { cancelled = true; };
    }, [dean, caseId]);

    const resolve = async event => {
        event.preventDefault();
        if (saving || !comment.trim()) return;

        setSaving(true);
        setSaveError('');
        try {
            const result = await api.resolveAndReturn(caseId, comment.trim());
            setConfirmation(result.message);
            setDetail(previous => ({
                ...previous,
                status: 'Resolved',
                can_resolve_and_return: false,
                last_return_destination: previous.return_destination
            }));
            setComment('');
            const refreshed = await api.caseDetail(dean, caseId);
            setDetail(refreshed.data);
        } catch (err) {
            setSaveError(Object.values(err.errors || {}).flat()[0] || err.message);
        } finally {
            setSaving(false);
        }
    };

    return <>
        <Link to={base} className={linkClass}>Back to assigned cases</Link>
        {loadError && <p role="alert" className={errorClass}>{loadError}</p>}
        {!detail && !loadError && <p role="status">Loading case…</p>}
        {detail &&
            <section className="mt-4 space-y-4 rounded-lg bg-white p-6">
                <div>
                    <p className="text-sm text-muted">{detail.reference} · {detail.type}</p>
                    <h2 className="mt-1 text-xl font-bold">{detail.subject}</h2>
                </div>
                <Badge>{detail.status}</Badge>
                <Insight id={caseId}/><p className="whitespace-pre-wrap">{detail.description}</p>
                {detail.last_return_destination &&
                    <p className="text-sm text-muted">Last returned to {detail.last_return_destination}.</p>}
                {confirmation && <p role="status" className="rounded-lg bg-soft p-3">{confirmation}</p>}
                {saveError && <p role="alert" className={errorClass}>{saveError}</p>}
                <div>
                    <h3 className="font-bold">Case history</h3>
                    {detail.history.length ? (
                        <ul className="mt-2 space-y-3">
                            {detail.history.map(entry => (
                                <li key={entry.id}>
                                    <p className="text-sm font-semibold">{entry.date_label} · {entry.event}</p>
                                    {entry.comment && <p className="whitespace-pre-wrap text-sm text-muted">{entry.comment}</p>}
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-sm text-muted">No history recorded.</p>}
                </div>
                {detail.can_resolve_and_return &&
                    <form onSubmit={resolve} className="space-y-3 border-t border-line pt-4">
                        <label className="block text-sm font-semibold">
                            Comment for the {detail.return_destination}
                            <textarea
                                className="mt-1 block w-full rounded-lg border border-line p-3"
                                rows={4}
                                required
                                maxLength={2000}
                                value={comment}
                                onChange={event => setComment(event.target.value)}
                            />
                        </label>
                        <Button type="submit" disabled={saving || !comment.trim()}>
                            {saving ? 'Returning…' : `Mark solved and return to the ${detail.return_destination}`}
                        </Button>
                    </form>
                }
            </section>
        }
    </>;
}

export default function AssignedCases({ dean, caseId }) {
    const base = dean ? '/dean/cases' : '/deputy-proctor/cases';

    return <>
        <Heading title={caseId ? 'Case details' : 'Assigned cases'} role={dean ? roles.dean : roles.proctor} />
        {caseId ? <CaseDetail dean={dean} base={base} caseId={caseId} /> : <CaseList dean={dean} base={base} />}
    </>;
}
