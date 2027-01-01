
export const BASE = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://127.0.0.1:8000/api')).replace(/\/$/, '');

function networkError() {
    const err = new Error(`Cannot reach the server at ${BASE}. Is Laravel running (php artisan serve)?`);
    err.status = 0;
    err.errors = {};
    return err;
}

export function clearStaffSession() {
    sessionStorage.removeItem('sv_staff_token');
    sessionStorage.removeItem('sv_staff_role');
    sessionStorage.removeItem('sv_staff_name');
}

export function staffHeaders() {
    const token = sessionStorage.getItem('sv_staff_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(path, options = {}) {
    let res;

    try {
        res = await fetch(`${BASE}${path}`, {
            ...options,
            headers: {
                Accept: 'application/json',
                ...staffHeaders(),
                ...(options.body ? { 'Content-Type': 'application/json' } : {})
            }
        });
    } catch {
        throw networkError();
    }

    const body = await res.json().catch(() => null);

    if (!res.ok) {
        const err = new Error(body?.message || `Request failed (${res.status})`);
        err.status = res.status;
        err.errors = body?.errors || {};
        throw err;
    }

    return body;
}

const area = dean => dean === 'officer' ? 'officer' : (dean ? 'dean' : 'deputy-proctor');

const query = (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return q ? `?${q}` : '';
};

// Existing staff dashboard API
export const api = {
    staffLogin: (email, password,code) => request('/staff/login', {
        method: 'POST',
        body: JSON.stringify({ email, password,code })
    }),
    staffLogout: () => request('/staff/logout', { method: 'POST' }),

    overview: dean => request(`/${area(dean)}/overview`),
    cases: (dean, limit = 3) => request(`/${area(dean)}/cases?limit=${limit}`),
    assignedCases: (dean, page) => request(`/${area(dean)}/cases${query({ page, limit: 15 })}`),
    resolveAndReturn: (id, comment) => request(`/dean/cases/${id}/resolve-and-return`, {
        method: 'POST',
        body: JSON.stringify({ comment })
    }),
    caseDetail: (dean, id) => request(`/${area(dean)}/cases/${id}`),

    decision: id => request(`/dean/decisions/${id}`),
    recordDecision: (id, payload) =>
        request(`/dean/decisions/${id}`, { method: 'POST', body: JSON.stringify(payload) }),

    profile: dean => request(`/${area(dean)}/profile`),
    updateProfile: (dean, payload) =>
        request(`/${area(dean)}/profile`, { method: 'PUT', body: JSON.stringify(payload) }),

    messages: (dean, contactId, signal) =>
        request(`/${area(dean)}/messages${query({ contact_id: contactId })}`, { signal }),
    sendMessage: (dean, body, contactId) =>
        request(`/${area(dean)}/messages`, {
            method: 'POST',
            body: JSON.stringify({ body, contact_id: contactId })
        }),
    unreadCount: dean => request(`/${area(dean)}/messages/unread-count`),

    report: (dean, params) => request(`/${area(dean)}/reports${query(params)}`),

    downloadReport: async (dean, params) => {
        let res;

        try {
            res = await fetch(`${BASE}/${area(dean)}/reports/pdf${query(params)}`, {
                headers: { Accept: 'application/pdf, application/json', ...staffHeaders() }
            });
        } catch {
            throw networkError();
        }

        if (!res.ok) {
            const body = await res.json().catch(() => null);
            const err = new Error(body?.message || `Could not create the PDF (${res.status})`);
            err.errors = body?.errors || {};
            throw err;
        }

        const blob = await res.blob();
        const link = document.createElement('a');

        link.href = URL.createObjectURL(blob);
        link.download = `${area(dean)}-report-${new Date().toISOString().slice(0, 10)}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
};

// Chathuni's complaint verification and submission API
async function chathuniRequest(path, options = {}) {
    const token = sessionStorage.getItem('sv_token');
    const isFormData =
        typeof FormData !== 'undefined' && options.body instanceof FormData;

    let res;

    try {
        res = await fetch(`${BASE}${path}`, {
            ...options,
            headers: {
                Accept: 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
                ...(options.body && !isFormData
                    ? { 'Content-Type': 'application/json' }
                    : {}),
                ...options.headers,
            },
        });
    } catch {
        throw networkError();
    }

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        const msg = data.errors
            ? Object.values(data.errors).flat()[0]
            : data.message;

        const err = new Error(msg || 'Something went wrong');
        err.status = res.status;
        err.errors = data.errors || {};
        throw err;
    }

    return data;
}

const chathuniJson = (body) => ({
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
});

export const sendCode = payload =>
    chathuniRequest('/verify/send', chathuniJson(payload));

export const checkCode = payload =>
    chathuniRequest('/verify/check', chathuniJson(payload));

export const submitCase = formData =>
    chathuniRequest('/complaints', {
        method: 'POST',
        body: formData,
    });
