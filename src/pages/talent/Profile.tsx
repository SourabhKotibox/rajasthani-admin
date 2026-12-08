import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Loader2, Save, User } from 'lucide-react';
import { api } from '@/api/client';
import { useMyProfile } from '@/hooks/use-my-profile';
import { TalentEditStatus } from '@/components/TalentEditStatus';
import { FIELD_GROUPS, TALENT_FIELDS, readTalentForm, talentEditPayload, type TalentField } from '@/lib/talent-fields';

const GENDERS = ['Male', 'Female', 'Other', 'Non-Binary', 'Prefer Not to Say'];

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: TalentField;
  value: string;
  onChange: (value: string) => void;
}) {
  if (field.kind === 'textarea') {
    return (
      <textarea
        className="field"
        rows={field.key === 'bio' ? 5 : 3}
        value={value}
        placeholder={field.placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }
  if (field.kind === 'select') {
    return (
      <select className="field" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Select</option>
        {GENDERS.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    );
  }
  return (
    <input
      className="field"
      type={field.kind === 'number' ? 'number' : field.kind === 'date' ? 'date' : 'text'}
      value={value}
      required={field.required}
      placeholder={field.placeholder}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

export default function TalentProfileEdit() {
  const { data, loading, error, reload } = useMyProfile();
  const [form, setForm] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!data) return;
    const proposed = data.pendingEdit?.proposed ?? null;
    setForm(readTalentForm(data.profile, data.membership, proposed));
    setReady(true);
  }, [data]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!form.displayName?.trim()) {
      setFormError('Display name is required.');
      return;
    }
    setSaving(true);
    setFormError('');
    setNotice('');
    try {
      const result = await api.updateMyProfile(talentEditPayload(form));
      setNotice(result.message);
      await reload();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not submit your changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !ready) {
    return <p style={{ color: 'var(--color-muted-foreground)' }}>Loading your profile…</p>;
  }

  if (error && !data) {
    return (
      <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#991b1b', borderRadius: '12px', padding: '1rem' }}>
        {error}
      </div>
    );
  }

  const photoUrl = data?.profile?.photoUrl ? String(data.profile.photoUrl) : '';

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <div style={{ marginBottom: '1.25rem' }}>
        <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-muted-foreground)' }}>
          <Link to="/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Overview</Link>
          {' / Profile'}
        </p>
        <h1 className="font-serif" style={{ fontSize: '1.8rem', fontWeight: 800, marginTop: '0.25rem' }}>Edit profile details</h1>
        <p style={{ color: 'var(--color-muted-foreground)', fontSize: '0.9rem', maxWidth: 640, lineHeight: 1.6, marginTop: '0.35rem' }}>
          Submit the full form. If a change is already waiting, this replaces that submission. The live profile stays as it is until an admin approves the text.
        </p>
      </div>

      {data && <TalentEditStatus pendingEdit={data.pendingEdit} latestReviewedEdit={data.latestReviewedEdit} />}

      {notice && (
        <div style={{ background: '#EEF5E8', border: '1px solid #c5e6b0', color: '#2D5016', borderRadius: '12px', padding: '0.9rem 1rem', marginBottom: '1rem', fontWeight: 650 }}>
          {notice}
        </div>
      )}
      {formError && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#991b1b', borderRadius: '12px', padding: '0.9rem 1rem', marginBottom: '1rem' }}>
          {formError}
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '16px', padding: '1rem 1.15rem', marginBottom: '1.25rem' }}>
        <div style={{ width: 72, height: 72, borderRadius: '14px', overflow: 'hidden', background: 'var(--color-muted)', flexShrink: 0 }}>
          {photoUrl ? (
            <img src={photoUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><User size={24} /></div>
          )}
        </div>
        <div>
          <div style={{ fontWeight: 800 }}>Photo on file</div>
          <p style={{ fontSize: '0.84rem', color: 'var(--color-muted-foreground)', lineHeight: 1.5 }}>
            Talent accounts cannot upload or replace photos, video, or portfolio files. Ask the association office if the picture needs to change.
          </p>
        </div>
      </div>

      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {FIELD_GROUPS.map((group) => (
          <section key={group} style={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '16px', padding: '1.25rem' }}>
            <h2 className="font-serif" style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '1rem' }}>{group === 'Profile' ? 'Public profile text' : 'Registration form'}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '0.9rem 1rem' }}>
              {TALENT_FIELDS.filter((field) => field.group === group).map((field) => (
                <label key={field.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', gridColumn: field.kind === 'textarea' ? '1 / -1' : undefined }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                    {field.label}{field.required ? ' *' : ''}
                  </span>
                  <FieldControl
                    field={field}
                    value={form[field.key] ?? ''}
                    onChange={(value) => setForm((current) => ({ ...current, [field.key]: value }))}
                  />
                </label>
              ))}
            </div>
          </section>
        ))}

        <button type="submit" className="btn-primary" disabled={saving} style={{ alignSelf: 'flex-start', minWidth: 240, justifyContent: 'center' }}>
          {saving ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={16} />}
          {saving ? 'Submitting…' : 'Submit edit for approval'}
        </button>
      </form>
    </div>
  );
}
