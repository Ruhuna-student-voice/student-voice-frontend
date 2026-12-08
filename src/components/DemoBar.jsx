import { Link, useLocation } from 'react-router-dom';
import { demoSession, staffAccounts } from '../demo/session';

export default function DemoBar() {
    const { pathname } = useLocation();
    const workspace = staffAccounts[demoSession.read('role')]?.path;
    const showWorkspace = workspace && !pathname.startsWith(workspace) && !pathname.startsWith('/supuni/investigation');

    function reset() {
        if (!window.confirm('Reset this tab to the original sample data?')) return;
        demoSession.reset();
        window.location.assign(import.meta.env.BASE_URL === '/' ? '/?demo=1' : './?demo=1');
    }

    return (
        <aside className="demo-bar" aria-label="Presentation demo">
            <p><strong>Presentation demo</strong> <span>· Use sample details only</span></p>
            <nav aria-label="Demo navigation">
                <Link to="/">Student home</Link>
                <Link to={showWorkspace ? workspace : '/staff-login'}>{showWorkspace ? 'Staff workspace' : 'Staff sign-in'}</Link>
                <button type="button" onClick={reset}>Reset demo</button>
            </nav>
        </aside>
    );
}
