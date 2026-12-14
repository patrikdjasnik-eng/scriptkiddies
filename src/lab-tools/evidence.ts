export type LabEvidenceRecord = {
  id: string;
  name: string;
  createdAt: string;
  missionId: string | null;
  target: string | null;
  command: string | null;
  output: string[];
  source: 'terminal';
  simulated: true;
};

const STORAGE_KEY = 'rh-lab-evidence-v1';
const MAX_RECORDS = 500;

function isRecord(value: unknown): value is LabEvidenceRecord {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<LabEvidenceRecord>;
  return typeof item.id === 'string'
    && typeof item.name === 'string'
    && typeof item.createdAt === 'string'
    && (item.missionId === null || typeof item.missionId === 'string')
    && (item.target === null || typeof item.target === 'string')
    && (item.command === null || typeof item.command === 'string')
    && Array.isArray(item.output)
    && item.output.every(line => typeof line === 'string')
    && item.source === 'terminal'
    && item.simulated === true;
}

export function readLabEvidence(): LabEvidenceRecord[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(raw) ? raw.filter(isRecord).slice(0, MAX_RECORDS) : [];
  } catch {
    return [];
  }
}

export function createLabEvidence(input: Omit<LabEvidenceRecord, 'id' | 'createdAt' | 'source' | 'simulated'>): LabEvidenceRecord {
  const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : 'ev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  const record: LabEvidenceRecord = {
    ...input,
    id,
    createdAt: new Date().toISOString(),
    source: 'terminal',
    simulated: true
  };
  const next = [record, ...readLabEvidence()].slice(0, MAX_RECORDS);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // The caller still receives the in-memory record; storage quota/private mode may block persistence.
  }
  return record;
}

export function findLabEvidence(ids: string[]): LabEvidenceRecord[] {
  const wanted = new Set(ids);
  return readLabEvidence().filter(record => wanted.has(record.id));
}
