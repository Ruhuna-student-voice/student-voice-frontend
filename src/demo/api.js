import { demoSession, staffAccounts } from './session';
import { allDemoCases, describeCase, decisionData, openEvidence, recordStatus, reviseCase, saveDecision, startVerification, submitDemoCase, verifyDemoCode } from './cases';
import { demoPdf, downloadBlob } from './pdf';

const priorityRank = { High: 3, Medium: 2, Low: 1 };
const active = item => !['Resolved', 'Closed'].includes(item.status);
const needsDean = item => ['Escalated', 'Reopened'].includes(item.status) || item.prior_decision;
const optionStats = (labels, values) =>
    labels.map((label, key) => ({ key, label, value: values[key] }));

function scopeCases(scope, cases) {
    if (scope === 'dean') return cases.filter(needsDean);
    if (scope === 'deputy-proctor') return cases.filter(item => item.type === 'Complaint');
    if (scope === 'grievance' || scope === 'complaint') return cases.filter(item => item.type.toLowerCase() === scope);
    return cases;
}

export function staffStats(scope, cases) {
    const count = status => cases.filter(item => item.status === status).length;
    if (scope === 'dean') {
        return optionStats(['For review', 'Escalated', 'Reopened', 'Serious cases'], [
            cases.filter(active).length, count('Escalated'), count('Reopened'), cases.filter(item => item.priority === 'High').length,
        ]);
    }
    if (scope === 'deputy-proctor') {
        return optionStats(['Assigned cases', 'Investigating', 'Awaiting response', 'Completed this month'], [
            cases.filter(active).length, count('Under investigation'), count('Awaiting information'), count('Resolved'),
        ]);
    }
    return optionStats(['Visible cases', 'In progress', 'Pending updates', 'Closed this month'], [
        cases.length, cases.filter(active).length, count('Awaiting information'), count('Resolved'),
    ]);
}

export function demoReport(scope, { from = '', to = '' } = {}) {
    const cases = scopeCases(scope, allDemoCases());
    const periodCases = cases.filter(item => {
        const date = item.updated_at.slice(0, 10);
        return (!from || date >= from) && (!to || date <= to);
    });
    const account = { 'deputy-proctor': 'proctor', grievance: 'chairperson', complaint: 'counselling' };
    const role = staffAccounts[account[scope] ?? scope].name;

    return {
        title: 'Case activity report',
        role,
        period: { label: from || to ? `${from || 'Earliest'} to ${to || 'Latest'}` : 'All dates' },
        generated_at: new Date().toISOString(),
        stats: staffStats(scope, cases),
        sections: [{
            title: 'Cases updated', total: periodCases.length, columns: ['Reference', 'Subject', 'Status', 'Updated'],
            rows: periodCases.map(item => [item.reference_no, item.title, item.status, item.updated_at.slice(0, 10)]),
            empty: 'No cases in the selected period.',
        }],
    };
}

export function downloadDemoReport(scope, params) {
    const report = demoReport(scope, params);
    downloadBlob(demoPdf([
        'STUDENT VOICE | FACULTY OF SCIENCE | PRESENTATION DEMO',
        '', report.title, `Prepared for: ${report.role}`, `Period: ${report.period.label}`, '',
        ...report.stats.map(stat => `${stat.label}: ${stat.value}`),
        '',
        ...report.sections.flatMap(section => [
            `${section.title} (${section.total})`,
            ...section.rows.flatMap(([reference, subject, status, updated]) => [
                `${reference} | ${status} | ${updated}`,
                ...(subject.match(/.{1,80}(?:\s|$)|.{1,80}/g) ?? []),
            ]),
        ]),
    ]), 'student-voice-demo-report.pdf');
}

function listOfficerCases(params) {
    const scope = params.get('type');
    const cases = scopeCases(scope, allDemoCases());
    const keyword = params.get('search')?.toLowerCase() ?? '';
    const matches = cases.filter(item =>
        `${item.reference_no} ${item.title}`.toLowerCase().includes(keyword) &&
        (!params.get('status') || item.status === params.get('status')) &&
        (!params.get('priority') || item.priority === params.get('priority')),
    );
    const sort = params.get('sort');
    if (sort === 'priority') matches.sort((a, b) => priorityRank[b.priority] - priorityRank[a.priority]);
    else if (sort === 'due') matches.sort((a, b) => a.due_date.localeCompare(b.due_date));
    else if (sort === 'updated') matches.sort((a, b) => b.updated_at.localeCompare(a.updated_at));

    const page = Number(params.get('page')) || 1;
    const perPage = Number(params.get('per_page')) || 15;
    const start = (page - 1) * perPage;
    const visible = matches.slice(start, start + perPage);
    const stats = {
        open: cases.filter(active).length,
        under_investigation: cases.filter(item => item.status === 'Under investigation').length,
        awaiting_information: cases.filter(item => item.status === 'Awaiting information').length,
        under_review: cases.filter(item => item.status === 'Under review').length,
        awaiting_decision: cases.filter(item => item.status === 'Awaiting decision').length,
        resolved_this_month: cases.filter(item => item.status === 'Resolved').length,
    };

    return {
        cases: visible.map(item => {
            const daysLeft = Math.ceil((Date.parse(item.due_date) - Date.now()) / 86400000);
            return { ...item, days_left: daysLeft, is_overdue: daysLeft < 0 };
        }),
        stats,
        meta: { current_page: page, last_page: Math.max(1, Math.ceil(matches.length / perPage)), total: matches.length, from: start + 1, to: start + visible.length },
    };
}

function officer(path, params, payload) {
    const [, , id, action, fileId] = path.split('/').filter(Boolean);
    if (!id) return listOfficerCases(params);

    const item = allDemoCases().find(row => row.id === Number(id));
    if (!item) throw new Error('This demo case is unavailable.');
    if (action === 'files') return openEvidence(item, fileId);
    if (action === 'status') return recordStatus(id, payload.status, payload.reason, payload.student_message);
    if (action === 'priority') return reviseCase(id, row => {
        row.history.push({
            id: crypto.randomUUID(), old_status: row.status, new_status: row.status,
            reason: `Priority changed from ${row.priority} to ${payload.priority}.`, created_at: new Date().toISOString(),
        });
        row.priority = payload.priority;
    });
    if (action === 'notes') return reviseCase(id, row => {
        row.notes.push({ id: crypto.randomUUID(), note: payload.note, author: 'Demo reviewer', created_at: new Date().toISOString() });
    });
    return item;
}

function staff(path, params, method, payload) {
    const [scope, action, id] = path.split('/').filter(Boolean);
    const cases = scopeCases(scope, allDemoCases());
    if (action === 'overview') return { stats: staffStats(scope, cases) };
    if (action === 'cases' && !id) return { data: cases.slice(0, Number(params.get('limit')) || 3).map(describeCase) };
    if ((action === 'cases' || action === 'decisions') && id) {
        const item = cases.find(row => row.id === Number(id));
        if (!item) throw new Error('That case is unavailable in this demo workspace.');
        if (action === 'decisions' && method === 'POST') {
            saveDecision(id, payload);
            return { message: 'Decision recorded.' };
        }
        return { data: { ...decisionData(item), description: item.description } };
    }
    if (action === 'reports') return { data: demoReport(scope, Object.fromEntries(params)) };

    const isDean = scope === 'dean';
    const role = staffAccounts[isDean ? 'dean' : 'proctor'].name;
    if (action === 'profile') {
        if (method === 'PUT') demoSession.write(`profile_${scope}`, payload.name.trim());
        return { data: {
            name: demoSession.read(`profile_${scope}`, `Demo ${role}`), title: role, role,
            email: `${scope}@example.test`, faculty: 'Faculty of Science', member_since: 'Demo account',
        } };
    }
    if (action === 'messages' && id === 'unread-count') return { count: 0 };
    if (action === 'messages') {
        const messages = demoSession.read('staffMessages', [{
            id: 'sample-message', from: 'deputy-proctor', body: 'The case summary is ready for review.', sent_at: new Date().toISOString(),
        }]);
        if (method === 'POST') {
            messages.push({ id: crypto.randomUUID(), from: scope, body: payload.body, sent_at: new Date().toISOString() });
            demoSession.write('staffMessages', messages);
        }
        const otherRole = staffAccounts[isDean ? 'proctor' : 'dean'].name;
        return { data: {
            other: { name: `Demo ${otherRole}`, title: otherRole },
            messages: messages.map(message => ({ ...message, mine: message.from === scope })),
        } };
    }
    throw new Error('This action is unavailable in the presentation demo.');
}

export async function demoRequest(route, { method = 'GET', body, signal } = {}) {
    signal?.throwIfAborted();
    const { pathname, searchParams } = new URL(route, 'https://student-voice.example.test');
    const payload = typeof body === 'string' ? JSON.parse(body) : body;
    if (pathname === '/verify/send') return startVerification(payload);
    if (pathname === '/verify/check') return verifyDemoCode(payload);
    if (pathname === '/complaints') return submitDemoCase(payload);
    if (pathname.startsWith('/officer/')) return officer(pathname, searchParams, payload);
    return staff(pathname, searchParams, method, payload);
}
