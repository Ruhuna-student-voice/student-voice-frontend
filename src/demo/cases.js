import { demoCode, demoSession, sampleStudent, staffAccounts, studentSession } from './session';
import { demoPdf } from './pdf';

const campusYear = new Date().getFullYear();
const sampleEmail = sampleStudent.email;
const filesInMemory = new Map();
const outcomes = ['Uphold original decision', 'Revise decision', 'Refer for further investigation'];
const isoDaysAgo = days => new Date(Date.now() - days * 86400000).toISOString();
const assignedRole = type => type === 'Grievance' ? 'chairperson' : 'counselling';
const referenceFor = (id, type) => `FOS-${type[0]}-${campusYear}-${String(id).padStart(4, '0')}`;

function makeCase(id, type, title, status, description, days = 0) {
    return {
        id, type, title, status, description,
        reference_no: referenceFor(id, type),
        assigned_role: assignedRole(type),
        student_index_no: sampleStudent.regNo,
        email: sampleEmail,
        priority: status === 'Escalated' ? 'High' : 'Medium',
        created_at: isoDaysAgo(days),
        updated_at: isoDaysAgo(days),
        due_date: isoDaysAgo(-7).slice(0, 10),
        files: [], notes: [], history: [], replies: [],
    };
}

function seed() {
    const complaint = makeCase(142, 'Complaint', 'Laboratory access during scheduled practical sessions', 'Under review',
        'The laboratory was unavailable for two scheduled practical sessions. I would appreciate replacement sessions.', 2);
    complaint.files = [{ id: 1, name: 'practical-timetable.pdf', size: 920, sample: true }];
    complaint.history = [{
        id: 'sample-update', created_at: complaint.updated_at, old_status: 'Assigned', new_status: 'Under review',
        student_message: 'We are checking the laboratory timetable. Please confirm the affected dates.',
    }];

    const reopened = makeCase(138, 'Grievance', 'Request for review of assessment procedure', 'Reopened',
        'I would like clarification of the assessment criteria and an opportunity to discuss the outcome.', 4);
    reopened.reason = 'The student supplied new evidence after the original decision.';
    reopened.files = [{ id: 1, name: 'assessment-summary.pdf', size: 960, sample: true }];
    reopened.prior_decision = {
        outcome: 'Assessment reviewed', rationale: 'The original assessment was reviewed using the available records.',
        student_visible_outcome: 'The reviewing team reviewed the initial marking record.',
        decided_label: isoDaysAgo(6).slice(0, 10),
    };
    return [
        complaint, reopened,
        makeCase(145, 'Grievance', 'Request for clarification of marking criteria', 'Under investigation',
            'I am requesting a review of the criteria used to assess a group presentation.', 1),
        makeCase(129, 'Complaint', 'Concern regarding student facilities', 'Assigned',
            'Please review access to the faculty study area during practical sessions.', 5),
        makeCase(127, 'Grievance', 'Review of a practical assessment', 'Escalated',
            'The reviewing team referred the assessment for a higher-level decision.', 6),
    ];
}

export function allDemoCases() {
    return demoSession.read('cases') ?? seed();
}

export function reviseCase(id, update) {
    const cases = allDemoCases();
    const item = cases.find(row => row.id === Number(id));
    if (!item) throw new Error('This demo case is unavailable.');
    update(item);
    item.updated_at = new Date().toISOString();
    demoSession.write('cases', cases);
    return item;
}

export function recordStatus(id, status, reason, studentMessage) {
    return reviseCase(id, item => {
        item.history.push({
            id: crypto.randomUUID(), old_status: item.status, new_status: status,
            reason, student_message: studentMessage, created_at: new Date().toISOString(),
        });
        item.status = status;
        if (['Escalated', 'Reopened'].includes(status)) item.reason = reason;
    });
}

function addFiles(item, files) {
    files.forEach(file => {
        const id = (item.files.at(-1)?.id ?? 0) + 1;
        const sample = file.name === 'practical-timetable.pdf' && file.type === 'application/pdf';
        item.files.push({ id, name: file.name, size: file.size, sample });
        filesInMemory.set(`${item.id}:${id}`, file);
    });
}

export function openEvidence(item, fileId) {
    const file = item.files.find(entry => entry.id === Number(fileId));
    if (!file) throw new Error('This attachment is unavailable.');
    const blob = filesInMemory.get(`${item.id}:${file.id}`);
    if (blob) return blob;
    if (file.sample) return demoPdf(['Student Voice - demonstration evidence', '', file.name, item.reference_no]);
    throw new Error('This local attachment is unavailable after refresh.');
}

export function startVerification(payload) {
    const reg = payload.reg_no.trim();
    const email = payload.email.trim().toLowerCase();
    if (!/^SC\/\d{4}\/\d{4,}$/i.test(reg) || !payload.full_name.trim() || !email || !payload.phone.trim()) {
        throw new Error('Enter a registration number like SC/2023/90001 and complete the contact details.');
    }
    studentSession.clear();
    demoSession.write('verification', { reg, email, token: null });
    return { message: 'Demo code ready.' };
}

export function verifyDemoCode({ reg_no: reg, code }) {
    const pending = demoSession.read('verification');
    if (!pending || pending.reg !== reg || code !== demoCode) throw new Error('Use the six-digit demo code shown on this page.');
    const token = crypto.randomUUID();
    demoSession.write('verification', { ...pending, token });
    return { token };
}

export function submitDemoCase(form) {
    const pending = demoSession.read('verification');
    if (!pending?.token || pending.token !== studentSession.read('token')) throw new Error('Unauthenticated. Verify your demo details again.');
    const title = form.get('subject').trim();
    const description = form.get('description').trim();
    if (!title || !description) throw new Error('Enter a subject and description.');
    const cases = allDemoCases();
    const id = Math.max(...cases.map(item => item.id)) + 1;
    const type = form.get('type') === 'grievance' ? 'Grievance' : 'Complaint';
    const item = makeCase(id, type, title, 'Assigned', description);
    item.email = pending.email;
    item.student_index_no = pending.reg;
    addFiles(item, form.getAll('files[]'));
    demoSession.write('cases', [item, ...cases]);
    demoSession.write('lastCase', { reference: item.reference_no, email: item.email });
    demoSession.write('verification', null);
    return { reference: item.reference_no, reviewer: staffAccounts[item.assigned_role].name };
}

export function sendTrackingCode(reference, email) {
    const item = allDemoCases().find(row => row.reference_no === reference && row.email === email);
    if (!item) throw new Error('No demo case matches this reference and email.');
    demoSession.write('trackingRequest', reference);
}

export function verifyTrackingCode(reference, code) {
    if (demoSession.read('trackingRequest') !== reference || code !== demoCode) {
        throw new Error('Request an access code and enter the six digits shown.');
    }
    const unlocked = new Set(demoSession.read('unlocked', []));
    unlocked.add(reference);
    demoSession.write('unlocked', [...unlocked]);
}

export function trackedCase(reference) {
    if (!demoSession.read('unlocked', []).includes(reference)) return null;
    return allDemoCases().find(row => row.reference_no === reference) ?? null;
}

export function replyToCase(item, text, files) {
    return reviseCase(item.id, entry => {
        addFiles(entry, files);
        entry.replies.push({ id: crypto.randomUUID(), text, files: files.map(file => file.name), created_at: new Date().toISOString() });
    });
}

export function describeCase(item) {
    return { id: item.id, reference: item.reference_no, subject: item.title, type: item.type, status: item.status, updated: new Date(item.updated_at).toLocaleDateString('en-GB') };
}

export function decisionData(item) {
    return {
        ...describeCase(item),
        can_decide: ['Reopened', 'Escalated'].includes(item.status),
        reason: item.reason ?? 'This case is available for the Dean to review.',
        history: [
            { id: 'submitted', event: 'Case submitted', date_label: item.created_at.slice(0, 10) },
            ...item.history.map(h => ({ id: h.id, event: h.new_status, date_label: h.created_at.slice(0, 10) })),
        ],
        prior_decision: item.prior_decision,
        evidence: item.files.map(file => ({
            id: file.id, title: file.name, submitted_by: 'Demo student', submitted_on: item.created_at.slice(0, 10),
        })),
        outcomes,
    };
}

export function saveDecision(id, { decision, rationale, outcome }) {
    return reviseCase(id, item => {
        if (!decisionData(item).can_decide) throw new Error('This case is no longer waiting for a decision.');
        item.prior_decision = { outcome: decision, rationale, student_visible_outcome: outcome, decided_label: new Date().toISOString().slice(0, 10) };
        item.history.push({
            id: crypto.randomUUID(), old_status: item.status, new_status: 'Resolved',
            student_message: outcome, created_at: new Date().toISOString(),
        });
        item.status = 'Resolved';
    });
}
