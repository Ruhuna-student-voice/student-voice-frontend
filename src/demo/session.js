const prefix = 'sv_demo_';
const modeParam = new URLSearchParams(window.location.search).get('demo');
if (modeParam === '1') sessionStorage.setItem(prefix + 'enabled', '1');
if (modeParam === '0') sessionStorage.removeItem(prefix + 'enabled');

export const demoEnabled = sessionStorage.getItem(prefix + 'enabled') === '1';
export const demoCode = '123456';
export const demoPassword = 'demo123';
export const sampleStudent = {
    regNo: 'SC/2023/90001',
    fullName: 'Demo Student',
    email: 'student@example.test',
    phone: '0700000000',
};

export const staffAccounts = {
    chairperson: { name: 'Grievance Chairperson', path: '/supuni/chairperson' },
    counselling: { name: 'Deputy Counselling', path: '/supuni/counselling' },
    proctor: { name: 'Deputy Proctor', path: '/deputy-proctor' },
    dean: { name: 'Dean', path: '/dean' },
    registrar: { name: 'Admission Registrar', path: '/admission-registrar' },
};

export const demoSession = {
    read(key, fallback = null) {
        return JSON.parse(sessionStorage.getItem(prefix + key)) ?? fallback;
    },
    write(key, value) {
        sessionStorage.setItem(prefix + key, JSON.stringify(value));
    },
    reset() {
        for (const key of Object.keys(sessionStorage)) {
            if (key.startsWith(prefix) && key !== prefix + 'enabled') sessionStorage.removeItem(key);
        }
    },
};

export const studentSession = {
    read(key) {
        return sessionStorage.getItem((demoEnabled ? prefix : 'sv_') + key);
    },
    write(key, value) {
        sessionStorage.setItem((demoEnabled ? prefix : 'sv_') + key, value);
    },
    clear() {
        for (const key of ['token', 'reg']) {
            sessionStorage.removeItem((demoEnabled ? prefix : 'sv_') + key);
        }
    },
};
