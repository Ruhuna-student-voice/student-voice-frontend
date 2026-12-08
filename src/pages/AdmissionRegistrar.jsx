import { Link, useLocation } from 'react-router-dom';
import StaffLayout from '../components/StaffLayout';
import StaffMetrics from '../components/StaffMetrics';
import { Badge, Heading } from '../components/UI';
import { demoEnabled } from '../demo/session';
import { allDemoCases, describeCase } from '../demo/cases';
import { staffStats } from '../demo/api';
import Reports from './Reports';

const base = '/admission-registrar';
const role = 'Admission registrar';
const stats = ['Visible cases', 'In progress', 'Pending updates', 'Closed this month']
  .map(label => ({ key: label, label }));

const sections = {
  reports: { title: 'Reports', detail: 'Authorized reports for this role are unavailable.' },
  messages: { title: 'Messages', detail: 'Messages for this role are unavailable.' },
  profile: { title: 'My profile', detail: 'Profile details for this role are unavailable.' },
};

export default function AdmissionRegistrar() {
  const { pathname } = useLocation();
  const section = pathname.split('/')[2];
  const subpage = sections[section];
  const cases = demoEnabled ? allDemoCases() : [];

  if (demoEnabled && section === 'reports') {
    return <StaffLayout role={role} base={base} active="reports"><Reports registrar /></StaffLayout>;
  }

  return (
    <StaffLayout role={role} base={base} active={subpage ? section : 'overview'}>
      <Heading
        role={role}
        title={subpage?.title ?? 'Case monitoring'}
        description={subpage ? undefined : 'View authorized cases, relevant reports, and administrative actions.'}
      />
      {subpage ? (
        <section className="staff-cases"><p className="text-muted">{subpage.detail}</p></section>
      ) : (
        <>
          <StaffMetrics stats={demoEnabled ? staffStats("registrar", cases) : stats} />
          <section className="staff-cases" id="cases">
            <h2>Cases requiring attention</h2>
            <div className="overflow-x-auto">
              <table className="staff-cases__table">
                <thead>
                  <tr>
                    <th scope="col">REFERENCE / SUBJECT</th>
                    <th scope="col">TYPE</th>
                    <th scope="col">STATUS</th>
                    <th scope="col">UPDATED</th>
                  </tr>
                </thead>
                <tbody>
                  {cases.slice(0, 6).map(item => {
                    const row = describeCase(item);
                    return (
                      <tr key={row.id}>
                        <td><p className="font-bold text-primary">{row.reference}</p>{row.subject}</td>
                        <td>{row.type}</td>
                        <td><Badge>{row.status}</Badge></td>
                        <td>{row.updated}</td>
                      </tr>
                    );
                  })}
                  {!cases.length && <tr><td colSpan={4} className="text-muted">Registrar case data is unavailable.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
          <Link className="btn btn--primary mt-6" to={base + '/reports'}>View authorized reports</Link>
        </>
      )}
    </StaffLayout>
  );
}
