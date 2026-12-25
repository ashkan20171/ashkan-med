const PREFIX = 'ashkan-med:';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = window.localStorage.getItem(`${PREFIX}${key}`);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      console.warn(`Ashkan Med storage read failed for "${key}"`, error);
      return fallback;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
      return true;
    } catch (error) {
      console.warn(`Ashkan Med storage write failed for "${key}"`, error);
      return false;
    }
  },
  remove(key) {
    try { window.localStorage.removeItem(`${PREFIX}${key}`); }
    catch (error) { console.warn(`Ashkan Med storage removal failed for "${key}"`, error); }
  },
};
