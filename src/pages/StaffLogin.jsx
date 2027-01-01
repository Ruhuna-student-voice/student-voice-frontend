import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, clearStaffSession } from '../api';
import Header from '../components/Header';

const roleRoutes = {'Super Admin':'/workspace/Overview',
  'Deputy Proctor': '/deputy-proctor',
  Dean: '/dean',
  'Deputy Counselling': '/supuni/counselling',
  Chairperson: '/supuni/chairperson',
};

export default function StaffLogin() {
  const navigate = useNavigate();const [code,setCode]=useState(null)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const [busy, setBusy] = useState(false);
  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Enter your staff email and password.');
      return;
    }

    clearStaffSession();

    setBusy(true);
    try {
      const {token,user,challenge}=await api.staffLogin(username.trim(),password,code);
if(challenge){setCode('');return}
      const actualRole = ({super_admin:'Super Admin', dean: 'Dean', deputy_proctor: 'Deputy Proctor', chairperson: 'Chairperson', dcsc: 'Deputy Counselling' })[user.role];
      sessionStorage.setItem('sv_staff_token', token);
      sessionStorage.setItem('sv_staff_role', actualRole);
      sessionStorage.setItem('sv_staff_name', user.name);
      navigate(roleRoutes[actualRole], { replace: true });
    } catch (err) {
      setError(Object.values(err.errors || {}).flat()[0] || err.message);
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'block w-full rounded-md border border-line bg-white px-3.5 py-3 text-sm ' +
    'placeholder:text-[#a99fac] focus:border-plum focus:outline-none';

  return (
    <div className="mx-auto w-full max-w-[1100px] px-4">
      <Header />

      <main className="mx-auto w-full max-w-[1000px] px-4 py-10 min-[601px]:py-16">
        <h1 className="text-center text-2xl font-bold text-plum-dark">
          Staff login
        </h1>
        <p className="mb-6 mt-2 text-center text-xs text-muted">
          Sign in with your authorized university account.
        </p>

        <form
          onSubmit={onSubmit}
          className="mx-auto w-full max-w-[480px] rounded-lg bg-card p-6 min-[601px]:p-8"
        >
          <div className="flex flex-col gap-5">
            <label className="flex flex-col gap-2 text-xs font-semibold text-ink">
              Staff email
              <input
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your staff email" type="email"
                autoComplete="username"
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-2 text-xs font-semibold text-ink">
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                className={inputClass}
              />
            </label>

            {code!==null&&<label>Code sent to staff email<input className={inputClass} required pattern="[0-9]{6}" value={code} onChange={e=>setCode(e.target.value)}/></label>}{error && (
              <p role="alert" className="text-xs text-[#a3262f]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="rounded-md bg-lilac px-5 py-3 text-sm font-semibold text-plum-dark transition-colors hover:bg-[#c99ed0]"
            >
              Sign in
            </button>

            <p className="text-center text-xs text-muted">
              Students should use{' '}
              <Link to="/track" className="font-semibold text-plum hover:underline">
                Track a case
              </Link>
              .
            </p>
          </div>
        </form>
      </main>
    </div>
  );
}
