import { useEffect, useRef } from 'react';

export function Button({ children, secondary = false, className = '', ...props }) {
    const background = secondary ? 'bg-soft' : 'bg-action';

    return (
        <button
            className={`min-h-11 rounded-lg px-5 py-3 text-sm text-primary transition hover:brightness-95 ${background} ${className}`}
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

    useEffect(() => {
        const dialog = ref.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    return (
        <dialog
            ref={ref}
            onCancel={onClose}
            className="fixed inset-0 m-auto max-h-[85vh] w-[calc(100%-32px)] max-w-xl overflow-auto rounded-xl bg-white p-6 text-ink shadow-xl"
        >
            <div className="mb-5 flex items-center justify-between gap-4">
                <h2 className="text-xl font-bold">{title}</h2>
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
        <header className="mb-6">
            <p className="text-xs font-bold uppercase text-primary">{role}</p>
            <h1 className="mt-6 text-[28px] font-bold leading-[42px]">{title}</h1>
            <p className="mt-6 text-sm text-muted">{description}</p>
        </header>
    );
}
