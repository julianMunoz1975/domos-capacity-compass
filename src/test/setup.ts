import "@testing-library/jest-dom/vitest";

const memoryStores = new WeakMap<object, Map<string, string>>();
const storagePrototype = (window as Window & typeof globalThis).Storage.prototype;
const storageMethods = {
  clear: storagePrototype.clear,
  getItem: storagePrototype.getItem,
  key: storagePrototype.key,
  removeItem: storagePrototype.removeItem,
  setItem: storagePrototype.setItem,
};

Object.defineProperties(storagePrototype, {
  clear: {
    configurable: true,
    writable: true,
    value: function (this: Storage) {
      const values = memoryStores.get(this);
      if (values) return values.clear();
      return storageMethods.clear.call(this);
    },
  },
  getItem: {
    configurable: true,
    writable: true,
    value: function (this: Storage, key: string) {
      const values = memoryStores.get(this);
      return values ? (values.get(String(key)) ?? null) : storageMethods.getItem.call(this, key);
    },
  },
  key: {
    configurable: true,
    writable: true,
    value: function (this: Storage, index: number) {
      const values = memoryStores.get(this);
      return values ? ([...values.keys()][index] ?? null) : storageMethods.key.call(this, index);
    },
  },
  removeItem: {
    configurable: true,
    writable: true,
    value: function (this: Storage, key: string) {
      const values = memoryStores.get(this);
      if (values) return values.delete(String(key));
      return storageMethods.removeItem.call(this, key);
    },
  },
  setItem: {
    configurable: true,
    writable: true,
    value: function (this: Storage, key: string, value: string) {
      const values = memoryStores.get(this);
      if (values) return values.set(String(key), String(value));
      return storageMethods.setItem.call(this, key, value);
    },
  },
});

function memoryStorage(): Storage {
  const store = Object.create(storagePrototype) as Storage;
  memoryStores.set(store, new Map());
  Object.defineProperty(store, "length", {
    configurable: true,
    enumerable: true,
    get: () => memoryStores.get(store)?.size ?? 0,
  });
  return store;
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
