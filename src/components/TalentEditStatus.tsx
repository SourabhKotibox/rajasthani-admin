import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { ProfileEditRecord } from '@/api/client';
import { displayFieldValue, labelForField } from '@/lib/talent-fields';

function when(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}

export function TalentEditStatus({
  pendingEdit,
  latestReviewedEdit,
}: {
  pendingEdit: ProfileEditRecord | null;
  latestReviewedEdit: ProfileEditRecord | null;
}) {
  if (!pendingEdit && !latestReviewedEdit) return null;

  const proposed = Object.entries(pendingEdit?.proposed ?? {});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
      {pendingEdit && (
        <section style={{ background: '#FDF4DC', border: '1px solid #f5c842aa', borderRadius: '16px', padding: '1.15rem 1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            <Clock size={16} color="#7a5200" />
            <h2 style={{ fontSize: '1rem', fontWeight: 800, color: '#7a5200' }}>Edit pending admin approval</h2>
          </div>
          <p style={{ fontSize: '0.86rem', color: '#7a5200', lineHeight: 1.55, marginBottom: proposed.length ? '0.85rem' : 0 }}>
            You submitted this on {when(pendingEdit.createdAt) || 'your last save'}. The public profile still shows the last approved version until an admin reviews it.
          </p>
          {proposed.length > 0 && (
            <dl style={{ display: 'grid', gridTemplateColumns: 'minmax(140px, 200px) 1fr', gap: '0.35rem 0.75rem', margin: 0 }}>
              {proposed.map(([key, value]) => (
                <div key={key} style={{ display: 'contents' }}>
                  <dt style={{ fontSize: '0.75rem', fontWeight: 700, color: '#7a5200', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{labelForField(key)}</dt>
                  <dd style={{ margin: 0, fontSize: '0.88rem', color: '#3f2d00' }}>{displayFieldValue(value)}</dd>
                </div>
              ))}
            </dl>
          )}
        </section>
      )}

      {latestReviewedEdit && (
        <section style={{
          background: latestReviewedEdit.status === 'approved' ? '#EEF5E8' : '#FAEAEA',
          border: `1px solid ${latestReviewedEdit.status === 'approved' ? '#c5e6b0' : '#fca5a5'}`,
          borderRadius: '16px',
          padding: '1.15rem 1.25rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
            {latestReviewedEdit.status === 'approved'
              ? <CheckCircle2 size={16} color="#2D5016" />
              : <XCircle size={16} color="#8B1A1A" />}
            <h2 style={{ fontSize: '1rem', fontWeight: 800, color: latestReviewedEdit.status === 'approved' ? '#2D5016' : '#8B1A1A' }}>
              Last review: {latestReviewedEdit.status === 'approved' ? 'approved' : 'rejected'}
            </h2>
          </div>
          <p style={{ fontSize: '0.86rem', color: latestReviewedEdit.status === 'approved' ? '#2D5016' : '#8B1A1A', lineHeight: 1.55 }}>
            {when(latestReviewedEdit.reviewedAt) ? `Reviewed ${when(latestReviewedEdit.reviewedAt)}. ` : ''}
            {latestReviewedEdit.reviewNote
              ? latestReviewedEdit.reviewNote
              : latestReviewedEdit.status === 'approved'
                ? 'The approved text is now on your live profile.'
                : 'The live profile was left unchanged.'}
          </p>
        </section>
      )}
    </div>
  );
}
