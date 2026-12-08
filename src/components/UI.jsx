import { useEffect, useId, useRef } from 'react';

export function Button({ children, secondary = false, className = '', ...props }) {
    const variant = secondary ? 'btn--soft' : 'btn--primary';

    return (
        <button
            className={`btn ${variant} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}

export function Badge({ children, gold = false }) {
    let colors = 'bg-soft text-primary';
    if (gold) colors = 'bg-[#fff2d8] text-[#a16c19]';
    else if (children === 'Escalated') colors = 'bg-[#fbeaea] text-[#b04747]';

    return <span className={`inline-block rounded-lg p-2 text-xs font-semibold ${colors}`}>{children}</span>;
}

export function Modal({ title, children, onClose }) {
    const ref = useRef(null);
    const titleId = useId();

    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            className="fixed inset-0 m-auto max-h-[85vh] w-[calc(100%-32px)] max-w-xl overflow-auto rounded-xl bg-white p-6 text-ink shadow-xl"
        >
            <div className="mb-5 flex items-center justify-between gap-4">
                <h2 id={titleId} className="text-xl font-bold">{title}</h2>
                <button type="button" aria-label="Close dialog" onClick={onClose} className="rounded p-2">
                    ✕
                </button>
            </div>
            {children}
        </dialog>
    );
}

export function Heading({ role, title, description }) {
    return (
        <header className="staff-heading">
            <p className="staff-heading__role">{role}</p>
            <h1>{title}</h1>
            {description && <p className="staff-heading__description">{description}</p>}
        </header>
    );
}
