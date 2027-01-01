import {InboxBadge} from '../Assist'
import crest from '../assets/uni-logo.jpeg'
import { Link } from 'react-router-dom';

// active: 'overview' (default) | 'messages' | 'reports' | 'profile'
// unread: number of unread messages (shown as a badge next to "Messages")
export default function StaffLayout({ role, children, onUtility, active = 'overview', unread = 0 }) {
    const dean = role !== 'Deputy Proctor';
    const base = dean ? '/dean' : '/deputy-proctor';

    const on = 'rounded-lg bg-soft px-3 py-3 font-medium text-primary';
    const off = 'rounded-lg px-3 py-3 font-medium hover:bg-soft';

    return <div className="min-h-screen md:flex">
        <aside className="shrink-0 border border-line bg-white md:min-h-[1000px] md:w-64">
            <img
                src={crest}
                alt="University of Ruhuna"
                width="165"
                height="165"
                className="m-5 h-16 w-auto object-contain"
            />

            <div className="px-6 pt-[11px]">
                <p className="text-lg font-bold">STUDENT VOICE</p>
                <p className="mt-[14px] text-[10px] font-medium">
                    FACULTY OF SCIENCE<br />UNIVERSITY OF RUHUNA
                </p>
                <p className="mt-6 text-[11px] font-bold">WORKSPACE</p>

                <nav
                    aria-label="Staff navigation"
                    className="mt-[18px] flex flex-wrap items-start gap-[18px] md:flex-col"
                >
                    <Link to={base} className={active === 'overview' ? on : off}>Overview</Link>
                    <Link to={`${base}/cases`} className={active === 'cases' ? on : off}>Assigned cases</Link>

                    <Link to={`${base}/messages`} className={active === 'messages' ? on : off}>
                        Messages
                        {unread > 0 &&
                            <span
                                aria-label={`${unread} unread`}
                                className="ml-2 inline-block min-w-5 rounded-full bg-action px-1.5 text-center text-xs font-bold text-primary"
                            >
                                {unread}
                            </span>
                        }
                    </Link>

                    <Link to={`${base}/reports`} className={active === 'reports' ? on : off}>Reports</Link>

                    <Link to={`${base}/profile`} className={active === 'profile' ? on : off}>My profile</Link>
                <Link to="/workspace/Notifications"><InboxBadge/></Link>{sessionStorage.sv_staff_role==='Dean'&&<Link to="/workspace/Analytics">Analytics</Link>}</nav>

                <div className="my-[18px] text-[13px]">
                    <p className="font-semibold">{role}</p>
                    <button className="mt-3" onClick={() => onUtility('Sign out')}>Sign out</button>
                </div>
            </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 md:p-8">{children}</main>
    </div>;
}
