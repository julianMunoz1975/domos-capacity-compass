import { type Adapter, type Actor, validateActor } from "./engine";

/** Business snapshots live only in localStorage[domos-park-practicas-v2].
 * Resolve storage inside each operation, never during SSR/module evaluation.
 * Access-denied, quota and unavailable-browser errors propagate to the provider.
 * setItem replaces one complete serialized snapshot; the engine validates first.
 */
function storage(kind: "localStorage" | "sessionStorage"): Storage {
  if (typeof window === "undefined")
    throw new Error("El almacenamiento local solo está disponible en un navegador.");
  try {
    const value = kind === "localStorage" ? window.localStorage : window.sessionStorage;
    if (!value) throw new Error("Almacenamiento no disponible");
    return value;
  } catch (cause) {
    throw new Error(`El navegador no permite acceder a ${kind}. Los datos se conservan.`, {
      cause,
    });
  }
}

export const browserSnapshotStorage: Adapter = {
  getItem(key) {
    try {
      return storage("localStorage").getItem(key);
    } catch (cause) {
      throw new Error("No se pudieron leer los datos locales. No se sobrescribió la copia.", { cause });
    }
  },
  setItem(key, value) {
    try {
      storage("localStorage").setItem(key, value);
    } catch (cause) {
      throw new Error("No se pudieron guardar los datos locales. Los datos anteriores se conservan.", { cause });
    }
  },
};

export const SESSION_KEY = "domos-perfil";
/** Temporary demo profile, NOT authentication or identity verification.
 * Never store the profile in localStorage; validate parsed session JSON.
 */
export const browserDemoSession = {
  load(): Actor | null {
    try {
      const raw = storage("sessionStorage").getItem(SESSION_KEY);
      return raw === null ? null : validateActor(JSON.parse(raw));
    } catch (cause) {
      throw new Error("No se pudo recuperar el perfil temporal. Volvé a ingresar.", { cause });
    }
  },
  save(actor: Actor): void {
    try {
      storage("sessionStorage").setItem(SESSION_KEY, JSON.stringify(validateActor(actor)));
    } catch (cause) {
      throw new Error("El navegador no permite guardar la sesión local.", { cause });
    }
  },
  clear(): void {
    try {
      storage("sessionStorage").removeItem(SESSION_KEY);
    } catch (cause) {
      throw new Error("No se pudo cerrar el perfil temporal. La sesión anterior se conserva.", { cause });
    }
  },
};