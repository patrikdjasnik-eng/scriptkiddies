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
  return typeof item.id === 'string' && item.id.length <= 100
    && typeof item.name === 'string' && item.name.length <= 64
    && typeof item.createdAt === 'string' && item.createdAt.length <= 40
    && (item.missionId === null || (typeof item.missionId === 'string' && item.missionId.length <= 100))
    && (item.target === null || (typeof item.target === 'string' && item.target.length <= 255))
    && (item.command === null || (typeof item.command === 'string' && item.command.length <= 1000))
    && Array.isArray(item.output) && item.output.length <= 20
    && item.output.every(line => typeof line === 'string' && line.length <= 2000)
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
  const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : 'ev-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
  const record: LabEvidenceRecord = {
    id,
    name: input.name.slice(0, 64),
    createdAt: new Date().toISOString(),
    missionId: input.missionId?.slice(0, 100) ?? null,
    target: input.target?.slice(0, 255) ?? null,
    command: input.command?.slice(0, 1000) ?? null,
    output: input.output.slice(0, 20).map(line => line.slice(0, 2000)),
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
