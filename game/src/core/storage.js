// localStorage save with a safe in-memory fallback (file:// and privacy modes).
const KEY = 'windmail-save-v1';
let memory = null;
export function loadSave() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fall through */ }
  return memory;
}
export function writeSave(data) {
  memory = data;
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* memory only */ }
}
export function clearSave() {
  memory = null;
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
}
