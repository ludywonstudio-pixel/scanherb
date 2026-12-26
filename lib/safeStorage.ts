const isStorageAvailable = () => {
  try {
    const key = '__storage_test__';
    window.localStorage.setItem(key, key);
    window.localStorage.removeItem(key);
    return true;
  } catch (e) {
    return false;
  }
};

const memoryStorage: Record<string, string> = {};

export const safeStorage = {
  getItem: (key: string): string | null => {
    try {
      if (isStorageAvailable()) {
        return window.localStorage.getItem(key);
      }
    } catch (e) {
      console.warn(`safeStorage.getItem failed for key "${key}":`, e);
    }
    return memoryStorage[key] || null;
  },
  setItem: (key: string, value: string): void => {
    try {
      if (isStorageAvailable()) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch (e) {
      console.warn(`safeStorage.setItem failed for key "${key}":`, e);
    }
    memoryStorage[key] = value;
  },
  removeItem: (key: string): void => {
    try {
      if (isStorageAvailable()) {
        window.localStorage.removeItem(key);
        return;
      }
    } catch (e) {
      console.warn(`safeStorage.removeItem failed for key "${key}":`, e);
    }
    delete memoryStorage[key];
  },
  clear: (): void => {
    try {
      if (isStorageAvailable()) {
        window.localStorage.clear();
        return;
      }
    } catch (e) {
      console.warn('safeStorage.clear failed:', e);
    }
    for (const key in memoryStorage) {
      delete memoryStorage[key];
    }
  }
};
