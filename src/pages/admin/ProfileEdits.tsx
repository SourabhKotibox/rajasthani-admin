import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { api, notifyAdminStats, type ProfileEditDetail, type ProfileEditRecord } from '@/api/client';
import { useAppDispatch, adminUpdateProfile } from '@/store';
import type { TalentProfile } from '@/data/mock';
import { displayFieldValue, labelForField } from '@/lib/talent-fields';

const FILTERS = ['pending', 'approved', 'rejected', 'all'] as const;
type Filter = (typeof FILTERS)[number];

function when(value?: string | null) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString();
}

export default function AdminProfileEdits() {
  const dispatch = useAppDispatch();
  const [filter, setFilter] = useState<Filter>('pending');
  const [rows, setRows] = useState<ProfileEditRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ProfileEditDetail | null>(null);
  const [detailError, setDetailError] = useState('');
  const [detailLoading, setDetailLoading] = useState(false);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState<'approve' | 'reject' | null>(null);
  const [actionError, setActionError] = useState('');

  const loadList = async (nextFilter = filter) => {
    setLoading(true);
    setListError('');
    try {
      const items = await api.getProfileEdits(nextFilter);
      setRows(items);
    } catch (err) {
      setListError(err instanceof Error ? err.message : 'Could not load edit requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadList(filter);
    setSelectedId(null);
    setDetail(null);
    setNote('');
  }, [filter]);

  const openRow = async (id: string) => {
    setSelectedId(id);
    setDetail(null);
    setDetailError('');
    setActionError('');
    setNote('');
    setDetailLoading(true);
    try {
      const next = await api.getProfileEdit(id);
      setDetail(next);
      setNote(next.reviewNote || '');
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Could not load this edit');
    } finally {
      setDetailLoading(false);
    }
  };

  const review = async (action: 'approve' | 'reject') => {
    if (!selectedId) return;
    setBusy(action);
    setActionError('');
    try {
      const body = { reviewNote: note.trim() };
      const result = action === 'approve'
        ? await api.approveProfileEdit(selectedId, body)
        : await api.rejectProfileEdit(selectedId, body);
      if (action === 'approve' && result.profile && (result.profile.id || result.profile._id)) {
        const profile = {
          ...result.profile,
          id: result.profile.id || result.profile._id,
        } as TalentProfile;
        dispatch(adminUpdateProfile(profile));
      }
      notifyAdminStats();
      await loadList(filter);
      await openRow(selectedId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Review failed');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
        <div>
          <h1 className="font-serif" style={{ fontSize: '1.75rem', fontWeight: 800 }}>Profile edit requests</h1>
          <p style={{ color: 'var(--color-muted-foreground)', marginTop: '0.3rem', fontSize: '0.9rem' }}>
            Text changes submitted by approved talent. Approving copies them onto the live profile. Rejecting leaves the public profile as it is.
          </p>
        </div>
        <div style={{ display: 'flex', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '10px', padding: '0.25rem', height: 'fit-content' }}>
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              style={{
                border: 'none',
                cursor: 'pointer',
                borderRadius: '8px',
                padding: '0.4rem 0.75rem',
                fontSize: '0.82rem',
                fontWeight: 700,
                textTransform: 'capitalize',
                background: filter === item ? 'var(--color-card)' : 'transparent',
                boxShadow: filter === item ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {listError && <p style={{ color: '#991b1b', marginBottom: '1rem' }}>{listError}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 360px) minmax(0, 1fr)', gap: '1rem', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {loading && <p style={{ color: 'var(--color-muted-foreground)' }}>Loading requests…</p>}
          {!loading && rows.length === 0 && (
            <div style={{ border: '1px dashed var(--color-border)', borderRadius: '14px', padding: '2rem 1rem', textAlign: 'center', color: 'var(--color-muted-foreground)' }}>
              No {filter === 'all' ? '' : filter} edit requests.
            </div>
          )}
          {rows.map((row) => {
            const active = selectedId === String(row.id);
            return (
              <button
                key={String(row.id)}
                type="button"
                onClick={() => void openRow(String(row.id))}
                style={{
                  textAlign: 'left',
                  background: active ? 'var(--color-primary-subtle)' : 'var(--color-card)',
                  border: `1px solid ${active ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  borderRadius: '14px',
                  padding: '0.9rem 1rem',
                  cursor: 'pointer',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.5rem', alignItems: 'center' }}>
                  <strong>{row.user?.fullName || row.profile?.displayName || 'Talent'}</strong>
                  <span className={`badge ${row.status === 'approved' ? 'badge-success' : row.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>{row.status}</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--color-muted-foreground)', marginTop: '0.25rem' }}>
                  {row.profile?.displayName || 'Profile'} · {(row.fields || Object.keys(row.proposed || {})).length} fields
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-muted-foreground)', marginTop: '0.2rem' }}>{when(row.updatedAt || row.createdAt)}</div>
              </button>
            );
          })}
        </div>

        <div style={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '16px', padding: '1.25rem', minHeight: 320 }}>
          {!selectedId && <p style={{ color: 'var(--color-muted-foreground)' }}>Select a request to compare the proposal with the live profile.</p>}
          {detailLoading && <p style={{ color: 'var(--color-muted-foreground)' }}>Loading comparison…</p>}
          {detailError && <p style={{ color: '#991b1b' }}>{detailError}</p>}
          {detail && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div>
                  <h2 className="font-serif" style={{ fontSize: '1.35rem', fontWeight: 800 }}>{detail.user?.fullName || detail.profile?.displayName}</h2>
                  <p style={{ fontSize: '0.84rem', color: 'var(--color-muted-foreground)' }}>
                    {detail.user?.email} · profile {String(detail.profile?.status || '')}
                  </p>
                </div>
                <span className={`badge ${detail.status === 'approved' ? 'badge-success' : detail.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>{detail.status}</span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                  <thead>
                    <tr style={{ textAlign: 'left', color: 'var(--color-muted-foreground)', fontSize: '0.72rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                      <th style={{ padding: '0.45rem 0.4rem' }}>Field</th>
                      <th style={{ padding: '0.45rem 0.4rem' }}>Current</th>
                      <th style={{ padding: '0.45rem 0.4rem' }}>Proposed</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(detail.changes || []).map((change) => (
                      <tr key={change.field} style={{ background: change.changed ? 'rgba(250,147,26,0.08)' : 'transparent', borderTop: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '0.55rem 0.4rem', fontWeight: 700 }}>{labelForField(change.field)}</td>
                        <td style={{ padding: '0.55rem 0.4rem', color: 'var(--color-muted-foreground)' }}>{displayFieldValue(change.from)}</td>
                        <td style={{ padding: '0.55rem 0.4rem' }}>{displayFieldValue(change.to)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {detail.status === 'pending' ? (
                <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' }}>Note to the talent (optional)</span>
                    <textarea className="field" rows={3} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Visible on their profile page after you review" />
                  </label>
                  {actionError && <p style={{ color: '#991b1b', fontSize: '0.86rem' }}>{actionError}</p>}
                  <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                    <button type="button" className="btn-primary" disabled={busy !== null} onClick={() => void review('approve')}>
                      {busy === 'approve' ? <Loader2 size={15} /> : <CheckCircle2 size={15} />}
                      Approve edit
                    </button>
                    <button type="button" className="btn-outline" disabled={busy !== null} onClick={() => void review('reject')} style={{ color: '#991b1b', borderColor: '#fca5a5' }}>
                      {busy === 'reject' ? <Loader2 size={15} /> : <XCircle size={15} />}
                      Reject edit
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ marginTop: '1.1rem', display: 'flex', gap: '0.45rem', alignItems: 'flex-start', color: 'var(--color-muted-foreground)', fontSize: '0.88rem' }}>
                  <Clock size={15} style={{ marginTop: 2 }} />
                  <span>
                    Reviewed {when(detail.reviewedAt) || 'already'}.
                    {detail.reviewNote ? ` Note: ${detail.reviewNote}` : ' No note was left.'}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
