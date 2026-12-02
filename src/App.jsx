import React, { useEffect, useState } from 'react';
import StaffLayout from './components/StaffLayout';
import { Modal, Button } from './components/UI';
import DeputyProctor from './pages/DeputyProctor';
import Dean from './pages/Dean';
import DeanDecision from './pages/DeanDecision';
import Profile from './pages/Profile';
import Messages from './pages/Messages';
import Reports from './pages/Reports';
import { roles } from './data';
import { api } from './api';

export default function App() {
    const [path, setPath] = useState(window.location.hash || '#/deputy-proctor'),
        [utility, setUtility] = useState(null),
        [unread, setUnread] = useState(0);

    useEffect(() => {
        const update = () => {
            setPath(window.location.hash);
            setUtility(null);
        };

        window.addEventListener('hashchange', update);

        return () => window.removeEventListener('hashchange', update);
    }, []);

    const dean = path.startsWith('#/dean');

    // #/dean/profile , #/dean/messages , #/dean/reports  (and the same for #/deputy-proctor/...)
    const profile = /^#\/(dean|deputy-proctor)\/profile/.test(path);
    const messages = /^#\/(dean|deputy-proctor)\/messages/.test(path);
    const reports = /^#\/(dean|deputy-proctor)\/reports/.test(path);

    // #/dean/decision/5  ->  case id 5  (no id: the page picks a case itself)
    const decisionId = path.match(/^#\/dean\/decision\/(\d+)/)?.[1] ?? null;

    // Unread-message badge: check on every page change and every 15 seconds.
    useEffect(() => {
        let cancelled = false;

        const check = () =>
            api.unreadCount(dean)
                .then(r => !cancelled && setUnread(r.count))
                .catch(() => {});

        check();
        const timer = setInterval(check, 15000);

        return () => {
            cancelled = true;
            clearInterval(timer);
        };
    }, [dean, path]);

    let page;

    if (reports)
        page = <Reports key={dean ? 'dean' : 'proctor'} dean={dean} />;
    else if (messages)
        page = <Messages key={dean ? 'dean' : 'proctor'} dean={dean} />;
    else if (profile)
        page = <Profile key={dean ? 'dean' : 'proctor'} dean={dean} />;
    else if (path.startsWith('#/dean/decision'))
        page = <DeanDecision key={decisionId ?? 'auto'} id={decisionId} />;
    else if (dean)
        page = <Dean />;
    else
        page = <DeputyProctor />;

    const active = reports ? 'reports' : messages ? 'messages' : profile ? 'profile' : 'overview';

    return <>
        <StaffLayout
            role={dean ? roles.dean : roles.proctor}
            onUtility={setUtility}
            active={active}
            unread={unread}
        >
            {page}
        </StaffLayout>

        {utility &&
            <Modal
                title={utility}
                onClose={() => setUtility(null)}
            >
                <p className="text-muted">
                    {utility === 'Sign out'
                        ? 'Authentication is not connected yet. Call your Laravel logout endpoint and redirect to your login page here.'
                        : `${utility} is outside pages 11, 12, and 15. Connect this navigation item to your existing ${utility.toLowerCase()} page.`
                    }
                </p>

                <Button
                    className="mt-5"
                    onClick={() => setUtility(null)}
                >
                    Close
                </Button>
            </Modal>
        }
    </>;
}
