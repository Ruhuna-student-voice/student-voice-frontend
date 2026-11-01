import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Button from '../components/Button';

export default function DeanDecision() {
    // Each input has its own state value.
    const [decision, setDecision] = useState('');
    const [rationale, setRationale] = useState('');
    const [outcome, setOutcome] = useState('');
    const [message, setMessage] = useState('');
    const [showEvidence, setShowEvidence] = useState(false);

    function handleSubmit(event) {
        event.preventDefault(); // Prevent the form from refreshing the page.

        if (!rationale.trim() || !outcome.trim()) {
            setMessage(
                'Please enter a rationale and a student-visible outcome.',
            );
            return;
        }

        // A browser confirmation keeps this beginner example small.
        const confirmed = window.confirm(
            'Review your decision for FOS-G-2026-0138\n\n' +
                'Decision: ' +
                decision +
                '\n\n' +
                'Rationale: ' +
                rationale +
                '\n\n' +
                'Student-visible outcome: ' +
                outcome +
                '\n\n' +
                'Record this decision in the demo?',
        );

        if (confirmed) {
            setMessage(
                'Decision recorded in this demo only. It has not been saved to a database.',
            );
        }
    }

    return (
        <div className="min-h-screen md:flex">
            <Sidebar role="Dean · Faculty of Science" home="/dean" />

            <main className="min-w-0 flex-1 p-5 md:p-8">
                <p className="text-xs font-bold uppercase text-primary">
                    Dean · Faculty of Science
                </p>
                <h1 className="mt-6 text-[28px] font-bold leading-[42px]">
                    Record a decision
                </h1>
                <p className="mt-6 text-muted">
                    FOS-G-2026-0138 · Reopened case
                </p>

                <div className="mt-6 grid items-start gap-6 xl:grid-cols-[540fr_556fr]">
                    <section className="rounded-lg bg-white p-6">
                        <span className="inline-block rounded-lg bg-[#fff2d8] p-2 text-xs font-semibold text-[#a16c19]">
                            Reopened
                        </span>
                        <h2 className="mt-4 text-xl font-bold">
                            Why this case needs review
                        </h2>
                        <p className="mt-4">
                            The student supplied additional evidence after the
                            original decision. Review the earlier findings and
                            the new material before recording a higher-level
                            outcome.
                        </p>
                        <h3 className="mt-4 text-[17px] font-bold">
                            Case history
                        </h3>
                        <div className="mt-4 text-muted">
                            <p>08 Oct · Original decision recorded</p>
                            <p>12 Oct · Student requested reopening</p>
                            <p>14 Oct · Referred to the Dean</p>
                        </div>
                        <div className="mt-4">
                            <Button
                                secondary
                                onClick={() => setShowEvidence(!showEvidence)}
                            >
                                View evidence and prior decision
                            </Button>
                        </div>
                        {showEvidence && (
                            <p
                                role="status"
                                className="mt-4 rounded-lg bg-soft p-3"
                            >
                                No evidence files or prior decision details are
                                included in this demo.
                            </p>
                        )}
                    </section>

                    <form
                        onSubmit={handleSubmit}
                        onChange={() => setMessage('')}
                        className="space-y-4 rounded-lg bg-white p-6"
                    >
                        <div>
                            <label
                                htmlFor="decision"
                                className="block text-[13px] font-semibold"
                            >
                                Decision
                            </label>
                            <select
                                id="decision"
                                required
                                value={decision}
                                onChange={(event) =>
                                    setDecision(event.target.value)
                                }
                                className="mt-[6px] h-[51px] w-full rounded-lg border border-line bg-white px-[14px] text-sm"
                            >
                                <option value="">Select outcome</option>
                                <option>Uphold original decision</option>
                                <option>Revise original decision</option>
                                <option>Refer for further investigation</option>
                                <option>Resolve and close case</option>
                            </select>
                        </div>
                        <div>
                            <label
                                htmlFor="rationale"
                                className="block text-[13px] font-semibold"
                            >
                                Decision rationale
                            </label>
                            <textarea
                                id="rationale"
                                required
                                value={rationale}
                                onChange={(event) =>
                                    setRationale(event.target.value)
                                }
                                placeholder="Document the evidence considered and reasons…"
                                className="mt-[6px] block h-[93px] w-full resize-y rounded-lg border border-line p-[14px] text-sm placeholder:text-muted"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="outcome"
                                className="block text-[13px] font-semibold"
                            >
                                Student-visible outcome
                            </label>
                            <input
                                id="outcome"
                                required
                                value={outcome}
                                onChange={(event) =>
                                    setOutcome(event.target.value)
                                }
                                placeholder="Write a clear explanation for the student…"
                                className="mt-[6px] h-[51px] w-full rounded-lg border border-line px-[14px] text-sm placeholder:text-muted"
                            />
                        </div>
                        <Button type="submit">
                            Review &amp; record decision
                        </Button>
                        <p className="text-xs text-muted">
                            A confirmation step shows the outcome before it is
                            recorded.
                        </p>
                        {message && (
                            <p role="status" className="rounded-lg bg-soft p-3">
                                {message}
                            </p>
                        )}
                    </form>
                </div>
            </main>
        </div>
    );
}
