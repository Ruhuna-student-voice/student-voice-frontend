import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Sidebar({ role, home }) {
    const [message, setMessage] = useState('');

    return (
        <aside className="shrink-0 border border-line bg-white md:min-h-[1000px] md:w-64">
            <img
                src="/assets/ruhuna-logo.png"
                alt="University of Ruhuna"
                width="165"
                height="165"
                className="h-[165px] w-[165px] object-cover"
            />

            <div className="px-6 pt-[11px]">
                <p className="text-lg font-bold">STUDENT VOICE</p>
                <p className="mt-[14px] text-[10px] font-medium">
                    FACULTY OF SCIENCE
                    <br />
                    UNIVERSITY OF RUHUNA
                </p>
                <p className="mt-6 text-[11px] font-bold">WORKSPACE</p>

                <nav
                    aria-label="Staff navigation"
                    className="mt-[18px] flex flex-wrap items-start gap-[18px] md:flex-col"
                >
                    <Link
                        to={home}
                        className="rounded-lg bg-soft px-3 py-3 text-primary"
                    >
                        Overview
                    </Link>
                    <Link
                        to={home}
                        className="rounded-lg px-3 py-3 hover:bg-soft"
                    >
                        Assigned cases
                    </Link>
                    <button
                        onClick={() =>
                            setMessage(
                                'The Messages page is not included in this demo.',
                            )
                        }
                        className="rounded-lg px-3 py-3 hover:bg-soft"
                    >
                        Messages
                    </button>
                    <button
                        onClick={() =>
                            setMessage(
                                'The Reports page is not included in this demo.',
                            )
                        }
                        className="rounded-lg px-3 py-3 hover:bg-soft"
                    >
                        Reports
                    </button>
                    <button
                        onClick={() =>
                            setMessage(
                                'The profile page is not included in this demo.',
                            )
                        }
                        className="rounded-lg px-3 py-3 hover:bg-soft"
                    >
                        My profile
                    </button>
                </nav>

                <p className="mt-[18px] text-[13px] font-semibold">{role}</p>
                <button
                    onClick={() =>
                        setMessage(
                            'This demo has no login session to sign out of.',
                        )
                    }
                    className="mt-3 text-[13px]"
                >
                    Sign out
                </button>

                {message && (
                    <div
                        role="status"
                        className="my-4 rounded-lg bg-soft p-3 text-xs"
                    >
                        <p>{message}</p>
                        <button
                            onClick={() => setMessage('')}
                            className="mt-2 underline"
                        >
                            Dismiss
                        </button>
                    </div>
                )}
            </div>
        </aside>
    );
}
