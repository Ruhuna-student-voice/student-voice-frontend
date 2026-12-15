import { useEffect, useState } from 'react';
import { Button, Heading } from '../components/UI';
import { roles } from '../data';
import { api } from '../api';

const initials = name =>
    (name || '?')
        .split(/[\s,]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join('');

export default function Profile({ dean = false }) {
    const [profile, setProfile] = useState(null),
        [name, setName] = useState(''),
        [loading, setLoading] = useState(true),
        [error, setError] = useState(null),
        [saving, setSaving] = useState(false),
        [saved, setSaved] = useState(false),
        [saveError, setSaveError] = useState(null);

    useEffect(() => {
        let cancelled = false;

        api.profile(dean)
            .then(r => {
                if (cancelled) return;
                setProfile(r.data);
                setName(r.data.name);
            })
            .catch(e => !cancelled && setError(e.message))
            .finally(() => !cancelled && setLoading(false));

        return () => { cancelled = true; };
    }, [dean]);

    const save = async e => {
        e.preventDefault();
        setSaving(true);
        setSaved(false);
        setSaveError(null);

        try {
            const r = await api.updateProfile(dean, { name });
            setProfile(r.data);
            setName(r.data.name);
            sessionStorage.setItem('sv_staff_name', r.data.name);
            setSaved(true);
        } catch (err) {
            const first = Object.values(err.errors || {}).flat()[0];
            setSaveError(first || err.message);
        } finally {
            setSaving(false);
        }
    };

    const field = 'mt-[6px] block w-full rounded-lg border border-line bg-white px-[14px] py-[14px] text-sm font-normal text-ink placeholder:text-muted';

    return <>
        <Heading
            role={dean === 'officer' ? sessionStorage.getItem('sv_staff_role') : dean ? roles.dean : roles.proctor}
            title="My profile"
            description="View your account details and update your display name."
        />

        {loading && <p className="text-muted">Loading profile…</p>}

        {error &&
            <p role="alert" className="rounded-lg bg-[#fbeaea] p-4 text-[#b04747]">{error}</p>
        }

        {profile &&
            <div className="grid items-start gap-6 xl:grid-cols-[540fr_556fr]">
                <section className="rounded-lg bg-white p-6">
                    <div className="flex items-center gap-4">
                        <div
                            aria-hidden="true"
                            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-soft text-xl font-bold text-primary"
                        >
                            {initials(profile.name)}
                        </div>

                        <div className="min-w-0">
                            <h2 className="break-words text-xl font-bold">{profile.name}</h2>
                            <p className="text-muted">{profile.title}</p>
                        </div>
                    </div>

                    <dl className="mt-6 space-y-4 break-words">
                        {[
                            ['Email', profile.email],
                            ['Role', profile.role],
                            ['Faculty', profile.faculty],
                            ['Account created', profile.member_since]
                        ].map(([k, v]) =>
                            <div key={k}>
                                <dt className="text-[11px] font-bold uppercase text-muted">{k}</dt>
                                <dd className="mt-1 font-semibold">{v}</dd>
                            </div>
                        )}
                    </dl>
                </section>

                <form className="space-y-4 rounded-lg bg-white p-6" onSubmit={save}>
                    <h2 className="text-xl font-bold">Edit profile</h2>

                    <label className="block text-[13px] font-semibold">
                        Display name
                        <input
                            required
                            name="name"
                            value={name}
                            minLength={2}
                            maxLength={100}
                            onChange={e => { setSaved(false); setName(e.target.value); }}
                            className={field}
                        />
                    </label>

                    <label className="block text-[13px] font-semibold">
                        Email
                        <input
                            readOnly
                            value={profile.email}
                            className={field + ' bg-soft/60 text-muted'}
                        />
                        <span className="mt-1 block text-xs font-normal text-muted">
                            Email and role are managed by the system administrator.
                        </span>
                    </label>

                    <Button type="submit" disabled={saving || name.trim() === profile.name}>
                        {saving ? 'Saving…' : 'Save changes'}
                    </Button>

                    {saved &&
                        <p role="status" className="rounded-lg bg-soft p-3 text-primary">
                            Profile updated.
                        </p>
                    }

                    {saveError &&
                        <p role="alert" className="rounded-lg bg-[#fbeaea] p-3 text-[#b04747]">
                            {saveError}
                        </p>
                    }
                </form>
            </div>
        }
    </>;
}
