import { Link } from 'react-router-dom';
import { useAppSelector } from '@/store';
import { useMyProfile } from '@/hooks/use-my-profile';
import { TalentEditStatus } from '@/components/TalentEditStatus';
import { FIELD_GROUPS, TALENT_FIELDS, displayFieldValue } from '@/lib/talent-fields';
import { ArrowRight, Sparkles, User } from 'lucide-react';

export default function TalentDashboard() {
  const authUser = useAppSelector((s) => s.auth.user);
  const { data, loading, error } = useMyProfile();
  const firstName = (authUser?.fullName || 'there').split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const profile = data?.profile;
  const membership = data?.membership;

  return (
    <div className="animate-fade-in" style={{ paddingBottom: '3rem' }}>
      <div style={{
        position: 'relative',
        background: 'linear-gradient(145deg,#1C1917 0%,#2c1f08 60%,#3b2a0a 100%)',
        borderRadius: '24px',
        padding: '2.25rem',
        marginBottom: '1.5rem',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 220, height: 220, borderRadius: '50%', background: 'radial-gradient(circle,rgba(245,200,66,0.18) 0%,transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', background: 'rgba(245,200,66,0.12)', border: '1px solid rgba(245,200,66,0.25)', borderRadius: '99px', padding: '0.25rem 0.8rem', marginBottom: '0.85rem' }}>
              <Sparkles size={11} style={{ color: '#F5C842' }} />
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#F5C842', letterSpacing: '0.08em', textTransform: 'uppercase' }}>{greeting}</span>
            </div>
            <h1 className="font-serif" style={{ fontSize: 'clamp(1.6rem,3vw,2.15rem)', fontWeight: 800, color: '#fff', lineHeight: 1.1, marginBottom: '0.55rem' }}>
              {firstName}, your profile is live.
            </h1>
            <p style={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.62)', maxWidth: 520, lineHeight: 1.65 }}>
              These are the details on file. You can edit the text. Every change waits for an admin before it replaces what the public site shows. Photos and other uploads are not part of this panel.
            </p>
          </div>
          <Link to="/dashboard/profile" className="btn-primary" style={{ background: '#F5C842', color: '#1C1917', borderColor: '#F5C842' }}>
            <User size={15} /> Edit profile details <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {loading && <p style={{ color: 'var(--color-muted-foreground)' }}>Loading your profile…</p>}
      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', color: '#991b1b', borderRadius: '12px', padding: '0.9rem 1rem', marginBottom: '1rem' }}>
          {error}
        </div>
      )}

      {data && (
        <>
          <TalentEditStatus pendingEdit={data.pendingEdit} latestReviewedEdit={data.latestReviewedEdit} />

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
            <article style={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '16px', padding: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{ width: 84, height: 84, borderRadius: '16px', overflow: 'hidden', background: 'var(--color-muted)', flexShrink: 0 }}>
                {profile?.photoUrl ? (
                  <img src={String(profile.photoUrl)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-muted-foreground)' }}>
                    <User size={28} />
                  </div>
                )}
              </div>
              <div>
                <div style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--color-muted-foreground)' }}>Live profile</div>
                <h2 className="font-serif" style={{ fontSize: '1.35rem', fontWeight: 800 }}>{profile?.displayName || authUser?.fullName}</h2>
                <p style={{ fontSize: '0.82rem', color: 'var(--color-muted-foreground)' }}>{data.user?.email || authUser?.email}</p>
                <span className="badge badge-success" style={{ marginTop: '0.45rem' }}>{profile?.status || 'approved'}</span>
              </div>
            </article>
            <article style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '16px', padding: '1.25rem' }}>
              <h2 style={{ fontSize: '0.95rem', fontWeight: 800, marginBottom: '0.4rem' }}>What you can change</h2>
              <p style={{ fontSize: '0.86rem', color: 'var(--color-muted-foreground)', lineHeight: 1.6 }}>
                Text fields only: your bio, contact details, categories, and the registration form. A new submission replaces any edit that is still waiting. The association handles photos, portfolio credits, and featuring.
              </p>
            </article>
          </div>

          {FIELD_GROUPS.map((group) => {
            const fields = TALENT_FIELDS.filter((field) => field.group === group);
            return (
              <section key={group} style={{ marginTop: '1.25rem', background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '16px', padding: '1.25rem 1.35rem' }}>
                <h2 className="font-serif" style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '0.9rem' }}>{group === 'Profile' ? 'Profile details' : 'Registration details'}</h2>
                <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.85rem 1.25rem', margin: 0 }}>
                  {fields.map((field) => {
                    const source = field.scope === 'membership' ? membership : profile;
                    return (
                      <div key={field.key}>
                        <dt style={{ fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: 'var(--color-muted-foreground)', marginBottom: '0.2rem' }}>{field.label}</dt>
                        <dd style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.45 }}>{displayFieldValue(source?.[field.key])}</dd>
                      </div>
                    );
                  })}
                </dl>
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
