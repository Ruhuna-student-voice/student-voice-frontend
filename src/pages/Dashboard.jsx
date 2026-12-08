import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Badge, Heading, Modal } from '../components/UI';
import StaffMetrics from '../components/StaffMetrics';
import { roles } from '../data';
import { api } from '../api';

const metrics = {
    proctor: ['Assigned cases', 'Investigating', 'Awaiting response', 'Completed this month'],
    dean: ['For review', 'Escalated', 'Reopened', 'Serious cases'],
};

export default function Dashboard({ dean = false }) {
    const navigate = useNavigate();
    const [stats, setStats] = useState([]),
        [cases, setCases] = useState([]),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(null),
        [selectedId, setSelectedId] = useState(null),
        [detail, setDetail] = useState(null),
        [detailError, setDetailError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        Promise.all([api.overview(dean), api.cases(dean, 3)])
            .then(([overview, list]) => {
                if (cancelled) return;
                setStats(overview.stats);
                setCases(list.data);
            })
            .catch(e => !cancelled && setError(e.message))
            .finally(() => !cancelled && setLoading(false));

        return () => { cancelled = true; };
    }, [dean]);

    const target = cases.find(c => c.id === selectedId)
        ?? (dean ? cases.find(c => c.status === 'Reopened') : null)
        ?? cases[0];

    const openCase = () => {
        if (!target) return;

        if (dean) {
            navigate(`/dean/decision/${target.id}`);
            return;
        }

        setDetail({ loading: true, reference: target.reference, subject: target.subject, status: target.status });
        setDetailError(null);

        api.caseDetail(false, target.id)
            .then(r => setDetail(r.data))
            .catch(e => setDetailError(e.message));
    };

    return <>
        <Heading
            role={dean ? roles.dean : roles.proctor}
            title={dean ? 'Cases for review' : 'Assigned cases'}
            description={
                dean
                    ? 'Review serious, escalated, and reopened cases.'
                    : 'Handle relevant cases within your assigned responsibilities.'
            }
        />

        {error &&
            <p role="alert" className="mb-6 rounded-lg bg-[#fbeaea] p-4 text-[#b04747]">
                {error}
            </p>
        }

        <StaffMetrics stats={stats.length ? stats : metrics[dean ? 'dean' : 'proctor'].map(label => ({ key: label, label }))} />

        <section id="cases" className="staff-cases">
            <h2>Cases requiring attention</h2>

            <div className="overflow-x-auto">
                <table className="staff-cases__table table-fixed">
                    <colgroup>
                        <col className="w-[47%]" />
                        <col className="w-[15%]" />
                        <col className="w-[22%]" />
                        <col className="w-[16%]" />
                    </colgroup>

                    <thead className="text-[11px] text-muted">
                        <tr>
                            {['REFERENCE / SUBJECT', 'TYPE', 'STATUS', 'UPDATED'].map(x =>
                                <th key={x} className="pb-4 font-bold">
                                    {x}
                                </th>
                            )}
                        </tr>
                    </thead>

                    <tbody>
                        {cases.map(c =>
                            <tr
                                key={c.id}
                                className={`last:[&>td]:pb-0 ${selectedId === c.id ? 'bg-soft/60' : ''}`}
                            >
                                <td className="pb-4 pr-3 align-top">
                                    <button
                                        aria-pressed={selectedId === c.id}
                                        onClick={() => setSelectedId(c.id)}
                                        className="text-left"
                                    >
                                        <span className="block text-xs font-bold text-primary">
                                            {c.reference}
                                        </span>
                                        <span className="mt-[3px] block font-semibold">
                                            {c.subject}
                                        </span>
                                    </button>
                                </td>

                                <td className="align-top text-[13px] text-muted">
                                    {c.type}
                                </td>

                                <td className="align-top">
                                    <Badge>{c.status}</Badge>
                                </td>

                                <td className="align-top text-xs text-muted">
                                    {c.updated_label}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {!loading && !error && cases.length === 0 &&
                    <p className="py-4 text-muted">No cases need attention.</p>
                }
                {loading && <p className="py-4 text-muted">Loading cases…</p>}
            </div>
        </section>

        <Button
            className="mt-6"
            disabled={!target}
            onClick={openCase}
        >
            Open assigned case
        </Button>

        {detail &&
            <Modal
                title={detail.subject}
                onClose={() => setDetail(null)}
            >
                <p className="mb-4 text-primary">
                    {detail.reference}
                </p>

                <Badge>{detail.status}</Badge>

                {detailError && <p role="alert" className="mt-4 text-[#b04747]">{detailError}</p>}
                {detail.loading && !detailError && <p className="mt-4 text-muted">Loading…</p>}

                {!detail.loading &&
                    <>
                        <p className="mt-4 text-muted">
                            {detail.description || 'No statement has been recorded for this case yet.'}
                        </p>

                        <h3 className="mt-4 text-[17px] font-bold">Case history</h3>
                        <div className="mt-2 text-muted">
                            {detail.history?.length
                                ? detail.history.map(h => <p key={h.id}>{h.date_label} · {h.event}</p>)
                                : <p>No history recorded.</p>
                            }
                        </div>
                    </>
                }
            </Modal>
        }
    </>;
}
