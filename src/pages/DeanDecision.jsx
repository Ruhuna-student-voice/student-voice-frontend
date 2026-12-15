import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge, Button, Heading, Modal } from '../components/UI';
import { roles } from '../data';
import { api, BASE, staffHeaders } from '../api';

const emptyForm = { decision: '', rationale: '', outcome: '' };

export default function DeanDecision({ id = null }) {
    const navigate = useNavigate();
    const [caseId, setCaseId] = useState(id),
        [data, setData] = useState(null),
        [loadError, setLoadError] = useState(null),
        [form, setForm] = useState(emptyForm),
        [modal, setModal] = useState(null),
        [saving, setSaving] = useState(false),
        [saveError, setSaveError] = useState(null),
        [fieldErrors, setFieldErrors] = useState({}),
        [saved, setSaved] = useState(false);

    const field = 'mt-[6px] block w-full rounded-lg border border-line bg-white px-[14px] py-[14px] text-sm font-normal text-ink placeholder:text-muted';

    // No id in the address (#/dean/decision): open the first reopened case, else the first case.
    useEffect(() => {
        if (caseId) return;
        let cancelled = false;

        api.cases(true, 50)
            .then(r => {
                if (cancelled) return;
                const pick = r.data.find(c => c.status === 'Reopened') ?? r.data[0];
                if (pick) setCaseId(pick.id);
                else setLoadError('There are no cases waiting for the Dean.');
            })
            .catch(e => !cancelled && setLoadError(e.message));

        return () => { cancelled = true; };
    }, [caseId]);

    const load = useCallback(() =>
        api.decision(caseId)
            .then(r => { setData(r.data); setLoadError(null); })
            .catch(e => setLoadError(e.message)), [caseId]);

    useEffect(() => {
        if (caseId) load();
    }, [caseId, load]);

    const change = e => {
        setSaved(false);
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const closeModal = () => {
        setModal(null);
        setSaveError(null);
    };

    const record = async () => {
        setSaving(true);
        setSaveError(null);
        setFieldErrors({});

        try {
            await api.recordDecision(caseId, form);
            setSaved(true);
            setModal(null);
            setForm(emptyForm);
            await load();
        } catch (e) {
            setSaveError(e.message);
            setFieldErrors(e.errors || {});
        } finally {
            setSaving(false);
        }
    };

    if (loadError && !data) {
        return <>
            <Heading role={roles.dean} title="Record a decision" description="" />
            <p role="alert" className="rounded-lg bg-[#fbeaea] p-4 text-[#b04747]">{loadError}</p>
            <Button secondary className="mt-4" onClick={() => navigate('/dean')}>
                Back to cases
            </Button>
        </>;
    }

    if (!data) {
        return <>
            <Heading role={roles.dean} title="Record a decision" description="Loading…" />
        </>;
    }

    const locked = !data.can_decide;
    const evidenceItems = data.evidence ?? [];

    return <>
        <Heading
            role={roles.dean}
            title="Record a decision"
            description={`${data.reference} · ${data.status} case`}
        />

        <div className="grid items-start gap-6 xl:grid-cols-[540fr_556fr]">
            <section className="rounded-lg bg-white p-6">
                <Badge gold={data.status === 'Reopened'}>{data.status}</Badge>
                <h2 className="mt-4 text-xl font-bold">Why this case needs review</h2>
                <p className="mt-4">{data.reason}</p>

                <h3 className="mt-4 text-[17px] font-bold">Case history</h3>
                <div className="mt-4 text-muted">
                    {data.history.length
                        ? data.history.map(h => <p key={h.id}>{h.date_label} · {h.event}</p>)
                        : <p>No history recorded.</p>
                    }
                </div>

                <Button secondary className="mt-4" onClick={() => setModal('evidence')}>
                    View evidence and prior decision
                </Button>
            </section>

            <form
                className="space-y-4 rounded-lg bg-white p-6"
                onSubmit={e => {
                    e.preventDefault();
                    if (locked || !form.rationale.trim() || !form.outcome.trim()) return;
                    setModal('confirm');
                }}
            >
                <label className="block text-[13px] font-semibold">
                    Decision
                    <select
                        required
                        name="decision"
                        value={form.decision}
                        onChange={change}
                        disabled={locked}
                        className={field}
                    >
                        <option value="">Select outcome</option>
                        {data.outcomes.map(o => <option key={o}>{o}</option>)}
                    </select>
                </label>

                <label className="block text-[13px] font-semibold">
                    Decision rationale
                    <textarea
                        required
                        name="rationale"
                        value={form.rationale}
                        onChange={change}
                        disabled={locked}
                        placeholder="Document the evidence considered and reasons…"
                        className={field + ' h-[93px] resize-y'}
                    />
                </label>

                <label className="block text-[13px] font-semibold">
                    Student-visible outcome
                    <input
                        required
                        name="outcome"
                        value={form.outcome}
                        onChange={change}
                        disabled={locked}
                        placeholder="Write a clear explanation for the student…"
                        className={field}
                    />
                </label>

                <Button type="submit" disabled={locked || saved}>Review &amp; record decision</Button>
                <p className="text-xs text-muted">A confirmation step shows the outcome before it is recorded.</p>

                {saved &&
                    <p role="status" className="rounded-lg bg-soft p-3 text-primary">
                        Decision recorded.
                    </p>
                }

                {locked && !saved &&
                    <p role="status" className="rounded-lg bg-soft p-3 text-primary">
                        A decision has already been recorded for this case.
                    </p>
                }
            </form>
        </div>

        {modal === 'evidence' &&
            <Modal title="Evidence and prior decision" onClose={closeModal}>
                <p className="text-muted">{data.reference}</p>

                <h3 className="mt-4 font-bold">Prior decision</h3>
                {data.prior_decision
                    ? <dl className="mt-2 space-y-3 break-words">
                        {[
                            ['Outcome', data.prior_decision.outcome],
                            ['Rationale', data.prior_decision.rationale],
                            ['Student-visible outcome', data.prior_decision.student_visible_outcome],
                            ['Recorded', data.prior_decision.decided_label]
                        ].map(([k, v]) =>
                            <div key={k}>
                                <dt className="text-[13px] font-bold">{k}</dt>
                                <dd className="whitespace-pre-wrap text-muted">{v}</dd>
                            </div>
                        )}
                    </dl>
                    : <p className="mt-2 text-muted">No prior decision has been recorded for this case.</p>
                }

                <h3 className="mt-4 font-bold">Evidence</h3>
                {evidenceItems.length
                    ? <ul className="mt-2 space-y-3">
                        {evidenceItems.map(ev =>
                            <li key={ev.id}>
                                <button type="button" className="font-semibold underline" onClick={async () => {
                                    try {
                                        const res = await fetch(BASE + '/dean/cases/' + caseId + '/files/' + ev.id, { headers: staffHeaders() });
                                        if (!res.ok) throw new Error('Evidence unavailable');
                                        const link = document.createElement('a');
                                        link.href = URL.createObjectURL(await res.blob());
                                        link.download = ev.title;
                                        link.click();
                                        setTimeout(() => URL.revokeObjectURL(link.href), 30000);
                                    } catch { window.alert('Could not download this evidence.'); }
                                }}>{ev.title}</button>
                                <p className="text-xs text-muted">Submitted by {ev.submitted_by} · {ev.submitted_on}</p>
                                {ev.description && <p className="mt-1 text-muted">{ev.description}</p>}
                            </li>
                        )}
                    </ul>
                    : <p className="mt-2 text-muted">No evidence has been attached to this case.</p>
                }
            </Modal>
        }

        {modal === 'confirm' &&
            <Modal title="Confirm decision" onClose={closeModal}>
                <dl className="space-y-4 break-words">
                    {[
                        ['Decision', form.decision],
                        ['Decision rationale', form.rationale],
                        ['Student-visible outcome', form.outcome]
                    ].map(([k, v]) =>
                        <div key={k}>
                            <dt className="font-bold">{k}</dt>
                            <dd className="mt-1 whitespace-pre-wrap text-muted">{v}</dd>
                        </div>
                    )}
                </dl>

                {saveError &&
                    <div role="alert" className="mt-4 rounded-lg bg-[#fbeaea] p-3 text-[#b04747]">
                        <p>{saveError}</p>
                        {Object.values(fieldErrors).flat().map(m => <p key={m}>{m}</p>)}
                    </div>
                }

                <div className="mt-6 flex gap-3">
                    <Button onClick={record} disabled={saving}>
                        {saving ? 'Recording…' : 'Confirm decision'}
                    </Button>
                    <Button secondary onClick={closeModal} disabled={saving}>Back to edit</Button>
                </div>
            </Modal>
        }
    </>;
}
