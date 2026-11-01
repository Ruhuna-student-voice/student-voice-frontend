import React from 'react';

// A small reusable button. The text between <Button> tags is children.
export default function Button({
    children,
    onClick,
    type = 'button',
    secondary = false,
}) {
    let color = 'bg-action';

    if (secondary) {
        color = 'bg-soft';
    }

    return (
        <button
            type={type}
            onClick={onClick}
            className={`min-h-11 rounded-lg px-5 py-3 text-sm text-primary hover:brightness-95 ${color}`}
        >
            {children}
        </button>
    );
}
