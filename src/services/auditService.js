import { storage } from '../utils/storage.js';

const KEY = 'audit-events';
const MAX_EVENTS = 2000;
const safeValue = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'boolean' || typeof value === 'number') return value;
  if (Array.isArray(value)) return `[${value.length} مورد]`;
  if (typeof value === 'object') return '[جزئیات]';
  const text = String(value);
  return text.length > 80 ? `${text.slice(0, 77)}...` : text;
};
const currentActor = () => {
  const session = storage.get('session', null);
  return session ? { id: session.id || '', name: session.name || '', role: session.role || '' } : { id: 'system', name: 'سیستم', role: 'system' };
};
export const auditService = {
  record({ action, module, entityType = '', entityId = '', description = '', before = null, after = null, branchId = '' }) {
    const actor = currentActor();
    const changes = {};
    if (before && after && typeof before === 'object' && typeof after === 'object') {
      const keys = new Set(['status', 'date', 'time', 'doctor', 'visitType', 'branchId']);
      for (const key of keys) {
        if (['password','token','phone','email','name','medicalHistory','diagnosis','notes'].includes(key)) continue;
        if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) {
          changes[key] = { before: safeValue(before[key]), after: safeValue(after[key]) };
        }
      }
    }
    const events = storage.get(KEY, []);
    const event = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      occurredAt: new Date().toISOString(),
      actor, action, module, entityType, entityId: String(entityId || ''),
      description, branchId, changes,
    };
    storage.set(KEY, [event, ...(Array.isArray(events) ? events : [])].slice(0, MAX_EVENTS));
    return event;
  },
  list(filters = {}) {
    const events = storage.get(KEY, []);
    const query = String(filters.query || '').trim().toLowerCase();
    return (Array.isArray(events) ? events : []).filter((event) => {
      const date = event.occurredAt?.slice(0, 10);
      return (!filters.action || filters.action === 'all' || event.action === filters.action) &&
        (!filters.module || filters.module === 'all' || event.module === filters.module) &&
        (!filters.actorId || event.actor?.id === filters.actorId) &&
        (!filters.from || date >= filters.from) && (!filters.to || date <= filters.to) &&
        (!query || `${event.actor?.name} ${event.description} ${event.entityId} ${event.module}`.toLowerCase().includes(query));
    });
  },
  clear() { storage.remove(KEY); },
  exportCsv(events = this.list()) {
    const columns = ['occurredAt','actorName','actorRole','action','module','entityType','entityId','description','branchId'];
    const rows = events.map((e) => [e.occurredAt,e.actor?.name,e.actor?.role,e.action,e.module,e.entityType,e.entityId,e.description,e.branchId]);
    const quote = (v) => `"${String(v ?? '').replaceAll('"','""')}"`;
    return [columns.join(','), ...rows.map((row) => row.map(quote).join(','))].join('\n');
  },
};
