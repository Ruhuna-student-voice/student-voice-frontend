import axios from 'axios';
import { demoEnabled, studentSession } from './demo/session';
import { demoRequest, downloadDemoReport } from './demo/api';
import { downloadBlob } from './demo/pdf';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/+$/, '');

function networkError() {
    const err = new Error(`Cannot reach the server at ${API_BASE_URL}. Is Laravel running (php artisan serve)?`);
    err.status = 0;
    err.errors = {};
    return err;
}

async function request(path, options = {}) {
    if (demoEnabled) return demoRequest(path, options);
    let res;

    try {
        res = await fetch(`${API_BASE_URL}${path}`, {
            ...options,
            headers: {
                Accept: 'application/json',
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

const area = dean => (dean ? 'dean' : 'deputy-proctor');

const query = (params = {}) => {
    const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return q ? `?${q}` : '';
};

// Existing staff dashboard API
export const api = {
    overview: dean => request(`/${area(dean)}/overview`),
    cases: (dean, limit = 3) => request(`/${area(dean)}/cases?limit=${limit}`),
    caseDetail: (dean, id) => request(`/${area(dean)}/cases/${id}`),

    decision: id => request(`/dean/decisions/${id}`),
    recordDecision: (id, payload) =>
        request(`/dean/decisions/${id}`, { method: 'POST', body: JSON.stringify(payload) }),

    profile: dean => request(`/${area(dean)}/profile`),
    updateProfile: (dean, payload) =>
        request(`/${area(dean)}/profile`, { method: 'PUT', body: JSON.stringify(payload) }),

    messages: dean => request(`/${area(dean)}/messages`),
    sendMessage: (dean, body) =>
        request(`/${area(dean)}/messages`, { method: 'POST', body: JSON.stringify({ body }) }),
    unreadCount: dean => request(`/${area(dean)}/messages/unread-count`),

    report: (dean, params) => request(`/${area(dean)}/reports${query(params)}`),

    downloadReport: async (dean, params) => {
        if (demoEnabled) return downloadDemoReport(area(dean), params);
        let res;

        try {
            res = await fetch(`${API_BASE_URL}/${area(dean)}/reports/pdf${query(params)}`, {
                headers: { Accept: 'application/pdf, application/json' }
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

        downloadBlob(await res.blob(), `${area(dean)}-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    }
};

// Chathuni's complaint verification and submission API
async function chathuniRequest(path, options = {}) {
    if (demoEnabled) return demoRequest(path, options);
    const token = studentSession.read('token');
    const isFormData =
        typeof FormData !== 'undefined' && options.body instanceof FormData;

    let res;

    try {
        res = await fetch(`${API_BASE_URL}${path}`, {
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

export async function officerRequest(path, { method = 'GET', data, signal, responseType } = {}) {
    if (demoEnabled) {
        const result = await demoRequest(path, { method, body: data, signal });
        return { data: result, headers: { 'content-type': result instanceof Blob ? result.type : 'application/json' } };
    }
    return axios({ url: API_BASE_URL + path, method, data, signal, responseType });
}
