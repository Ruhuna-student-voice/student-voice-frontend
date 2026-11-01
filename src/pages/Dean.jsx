import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';

// These are example cases from Figma. Replace them with API data later.
const cases = [
    {
        id: '0142',
        subject: 'Laboratory access during practical sessions',
        type: 'Grievance',
        status: 'Escalated',
        updated: '14 Oct 2026',
        statusClass: 'bg-[#fbeaea] text-[#b04747]',
    },
    {
        id: '0138',
        subject: 'Request for review of assessment procedure',
        type: 'Grievance',
        status: 'Reopened',
        updated: '13 Oct 2026',
        statusClass: 'bg-soft text-primary',
    },
    {
        id: '0129',
        subject: 'Concern regarding student facilities',
        type: 'Grievance',
        status: 'Assigned',
        updated: '12 Oct 2026',
        statusClass: 'bg-soft text-primary',
    },
];

export default function Dean() {
    const [selectedCase, setSelectedCase] = useState(null);
    const [message, setMessage] = useState('');
    const navigate = useNavigate();
    // A named function is easier to follow than putting all logic in onClick.
    function openCase() {
        if (selectedCase === null) {
            setMessage('Please select a case from the table first.');
            return;
        }
        if (selectedCase.id === '0138') {
            navigate('/dean/decision');
            return;
        }

        setMessage(
            'Selected: ' +
                selectedCase.subject +
                '. Full case details will be available when the backend is connected.',
        );
    }

    return (
        <div className="min-h-screen md:flex">
            <Sidebar role="Dean · Faculty of Science" home="/dean" />

            <main className="min-w-0 flex-1 p-5 md:p-8">
                <p className="text-xs font-bold uppercase text-primary">
                    Dean · Faculty of Science
                </p>
                <h1 className="mt-6 text-[28px] font-bold leading-[42px]">
                    Cases for review
                </h1>
                <p className="mt-6 text-muted">
                    Review serious, escalated, and reopened cases.
                </p>

                {/* Four statistic cards */}
                <section
                    aria-label="Case statistics"
                    className="mt-6 grid grid-cols-2 rounded-lg bg-white lg:grid-cols-4"
                >
                    <div className="px-6 py-4">
                        <p className="text-xs font-medium text-muted">
                            For review
                        </p>
                        <p className="mt-1 text-[28px] font-bold text-primary">
                            09
                        </p>
                    </div>
                    <div className="px-6 py-4">
                        <p className="text-xs font-medium text-muted">
                            Escalated
                        </p>
                        <p className="mt-1 text-[28px] font-bold text-primary">
                            04
                        </p>
                    </div>
                    <div className="px-6 py-4">
                        <p className="text-xs font-medium text-muted">
                            Reopened
                        </p>
                        <p className="mt-1 text-[28px] font-bold text-primary">
                            03
                        </p>
                    </div>
                    <div className="px-6 py-4">
                        <p className="text-xs font-medium text-muted">
                            Serious cases
                        </p>
                        <p className="mt-1 text-[28px] font-bold text-primary">
                            02
                        </p>
                    </div>
                </section>

                <section className="mt-6 rounded-lg bg-white p-6">
                    <h2 className="mb-4 text-xl font-bold">
                        Cases requiring attention
                    </h2>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] table-fixed text-left">
                            <colgroup>
                                <col className="w-[47%]" />
                                <col className="w-[15%]" />
                                <col className="w-[22%]" />
                                <col className="w-[16%]" />
                            </colgroup>
                            <thead className="text-[11px] text-muted">
                                <tr>
                                    <th className="pb-4">
                                        REFERENCE / SUBJECT
                                    </th>
                                    <th className="pb-4">TYPE</th>
                                    <th className="pb-4">STATUS</th>
                                    <th className="pb-4">UPDATED</th>
                                </tr>
                            </thead>
                            <tbody>
                                {/* map creates one table row for each case. */}
                                {cases.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="last:[&>td]:pb-0"
                                    >
                                        <td className="pb-4 pr-3 align-top">
                                            <button
                                                onClick={() => {
                                                    setSelectedCase(item);
                                                    setMessage('');
                                                }}
                                                aria-pressed={
                                                    selectedCase === item
                                                }
                                                className="rounded text-left aria-pressed:bg-soft"
                                            >
                                                <span className="block text-xs font-bold text-primary">
                                                    FOS-2026-{item.id}
                                                </span>
                                                <span className="mt-[3px] block font-semibold">
                                                    {item.subject}
                                                </span>
                                            </button>
                                        </td>
                                        <td className="align-top text-[13px] text-muted">
                                            {item.type}
                                        </td>
                                        <td className="align-top">
                                            <span
                                                className={`inline-block rounded-lg p-2 text-xs font-semibold ${item.statusClass}`}
                                            >
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="align-top text-xs text-muted">
                                            {item.updated}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>

                <div className="mt-6">
                    <Button onClick={openCase}>Open assigned case</Button>
                </div>
                {message && (
                    <p role="status" className="mt-4 rounded-lg bg-soft p-4">
                        {message}
                    </p>
                )}
            </main>
        </div>
    );
}
