export type TalentFieldKind = 'text' | 'textarea' | 'number' | 'list' | 'date' | 'select';
export type TalentFieldScope = 'profile' | 'membership';

export type TalentField = {
  key: string;
  label: string;
  group: string;
  kind: TalentFieldKind;
  scope: TalentFieldScope;
  required?: boolean;
  placeholder?: string;
};

export const TALENT_FIELDS: TalentField[] = [
  { key: 'displayName', label: 'Display name', group: 'Profile', kind: 'text', scope: 'profile', required: true, placeholder: 'Name shown on your public profile' },
  { key: 'stageName', label: 'Stage name', group: 'Profile', kind: 'text', scope: 'profile', placeholder: 'Professional or stage name' },
  { key: 'gender', label: 'Gender', group: 'Profile', kind: 'select', scope: 'profile' },
  { key: 'age', label: 'Age', group: 'Profile', kind: 'number', scope: 'profile' },
  { key: 'height', label: 'Height (cm)', group: 'Profile', kind: 'number', scope: 'profile' },
  { key: 'yearsOfExperience', label: 'Years of experience', group: 'Profile', kind: 'number', scope: 'profile' },
  { key: 'location', label: 'Location', group: 'Profile', kind: 'text', scope: 'profile', placeholder: 'City, region' },
  { key: 'bio', label: 'Bio', group: 'Profile', kind: 'textarea', scope: 'profile', placeholder: 'A short introduction' },
  { key: 'categories', label: 'Categories', group: 'Profile', kind: 'list', scope: 'profile', placeholder: 'Actor, Director' },
  { key: 'skills', label: 'Skills', group: 'Profile', kind: 'list', scope: 'profile', placeholder: 'Drama, Comedy' },
  { key: 'languages', label: 'Languages', group: 'Profile', kind: 'list', scope: 'profile', placeholder: 'Hindi, English' },
  { key: 'phone', label: 'Phone', group: 'Profile', kind: 'text', scope: 'profile' },
  { key: 'website', label: 'Website', group: 'Profile', kind: 'text', scope: 'profile', placeholder: 'https://' },
  { key: 'instagramUrl', label: 'Instagram', group: 'Profile', kind: 'text', scope: 'profile', placeholder: 'https://instagram.com/…' },
  { key: 'youtubeUrl', label: 'YouTube', group: 'Profile', kind: 'text', scope: 'profile', placeholder: 'https://youtube.com/…' },
  { key: 'imdbUrl', label: 'IMDb', group: 'Profile', kind: 'text', scope: 'profile', placeholder: 'https://imdb.com/name/…' },
  { key: 'fatherName', label: "Father / husband's name", group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'dob', label: 'Date of birth', group: 'Registration', kind: 'date', scope: 'membership' },
  { key: 'qualification', label: 'Qualification', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'presentStatus', label: 'Present status', group: 'Registration', kind: 'text', scope: 'membership', placeholder: 'Actor, Student, Freelancer' },
  { key: 'occupation', label: 'Occupation', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'address', label: 'Address', group: 'Registration', kind: 'textarea', scope: 'membership' },
  { key: 'place', label: 'Place', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'pincode', label: 'Pincode', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'contact', label: 'Contact number', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'aadharNo', label: 'Aadhar number', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'proposedBy', label: 'Proposed by', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'proposedByMembershipNo', label: 'Proposer membership no.', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'secondedBy', label: 'Seconded by', group: 'Registration', kind: 'text', scope: 'membership' },
  { key: 'secondedByMembershipNo', label: 'Seconder membership no.', group: 'Registration', kind: 'text', scope: 'membership' },
];

const EXTRA_LABELS: Record<string, string> = {
  fullName: 'Full name',
};

export function labelForField(key: string) {
  return TALENT_FIELDS.find((field) => field.key === key)?.label ?? EXTRA_LABELS[key] ?? key;
}

export function formatFieldValue(value: unknown): string {
  if (value == null) return '';
  if (Array.isArray(value)) return value.map((item) => String(item)).join(', ');
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(value)) return value.slice(0, 10);
  return String(value);
}

export function displayFieldValue(value: unknown): string {
  const text = formatFieldValue(value).trim();
  return text === '' ? '—' : text;
}

export function readTalentForm(
  profile: Record<string, unknown> | null | undefined,
  membership: Record<string, unknown> | null | undefined,
  proposed?: Record<string, unknown> | null,
): Record<string, string> {
  const form: Record<string, string> = {};
  for (const field of TALENT_FIELDS) {
    const source = field.scope === 'membership' ? membership : profile;
    const raw = proposed && Object.prototype.hasOwnProperty.call(proposed, field.key)
      ? proposed[field.key]
      : source?.[field.key];
    form[field.key] = formatFieldValue(raw);
  }
  if (!form.displayName && profile && typeof profile.displayName === 'string') {
    form.displayName = profile.displayName;
  }
  return form;
}

export function talentEditPayload(form: Record<string, string>): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  for (const field of TALENT_FIELDS) {
    const raw = (form[field.key] ?? '').trim();
    if (field.kind === 'list') {
      body[field.key] = raw ? raw.split(',').map((item) => item.trim()).filter(Boolean) : [];
    } else if (field.kind === 'number') {
      body[field.key] = raw === '' ? null : Number(raw);
    } else {
      body[field.key] = raw === '' ? null : raw;
    }
  }
  return body;
}

export const FIELD_GROUPS = ['Profile', 'Registration'] as const;
