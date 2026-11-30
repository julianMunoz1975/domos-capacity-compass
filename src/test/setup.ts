import "@testing-library/jest-dom/vitest";

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(String(key)) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => void values.delete(String(key)),
    setItem: (key, value) => values.set(String(key), String(value)),
  } as Storage;
}

// Node 26 may expose window without Web Storage in CI. Keep tests deterministic.
for (const name of ["localStorage", "sessionStorage"] as const) {
  let available: Storage | undefined;
  try {
    available = window[name];
  } catch {
    available = undefined;
  }
  if (!available) {
    const fallback = memoryStorage();
    Object.defineProperty(window, name, {
      configurable: true,
      enumerable: true,
      get: () => fallback,
    });
  }
}

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
