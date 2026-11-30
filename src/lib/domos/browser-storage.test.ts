// @vitest-environment jsdom
// @vitest-environment-options {"url":"http://localhost/"}

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { browserDemoSession, browserSnapshotStorage, SESSION_KEY } from "./browser-storage";
import { load, seed, STORAGE_KEY } from "./engine";

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("adaptador de almacenamiento del navegador", () => {
  it("guarda el snapshot validado en la clave de negocio y no guarda perfiles allí", () => {
    const snapshot = load(browserSnapshotStorage);
    browserDemoSession.save({ perfil: "Revisor", nombre: "Mar · demo" });
    expect(snapshot).toEqual(seed());
    expect(JSON.parse(window.localStorage.getItem("domos-park-practicas-v2") ?? "null")).toEqual(snapshot);
    expect(window.localStorage.getItem("domos-perfil")).toBeNull();
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(SESSION_KEY).toBe("domos-perfil");
    expect(browserDemoSession.load()).toEqual({ perfil: "Revisor", nombre: "Mar · demo" });
    browserDemoSession.clear();
    expect(browserDemoSession.load()).toBeNull();
  });
  it("sin window propaga errores para lectura, escritura y sesión", () => {
    vi.stubGlobal("window", undefined);
    expect(() => browserSnapshotStorage.getItem(STORAGE_KEY)).toThrow("leer");
    expect(() => browserSnapshotStorage.setItem(STORAGE_KEY, "{}" )).toThrow("guardar");
    expect(() => browserDemoSession.load()).toThrow("perfil temporal");
    expect(() => browserDemoSession.save({ perfil: "Auditor", nombre: "Luz" })).toThrow("sesión");
    expect(() => browserDemoSession.clear()).toThrow("cerrar");
  });
  it("acceso bloqueado no se trata como clave ausente ni reemplaza datos", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => { throw new Error("Bloqueado"); });
    expect(() => load(browserSnapshotStorage)).toThrow("leer");
    vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => { throw new Error("Bloqueado"); });
    expect(() => browserDemoSession.load()).toThrow("perfil temporal");
  });
  it("JSON corrupto o esquema inválido no se sobrescriben durante la carga", () => {
    for (const raw of ["{", JSON.stringify({ schemaVersion: 99 }), JSON.stringify({ ...seed(), alumnos: [] })]) {
      window.localStorage.setItem(STORAGE_KEY, raw);
      expect(() => load(browserSnapshotStorage)).toThrow();
      expect(window.localStorage.getItem(STORAGE_KEY)).toBe(raw);
    }
  });
  it("rechaza perfiles mal formados o desconocidos", () => {
    for (const raw of ["{", "null", JSON.stringify({ perfil: "Admin", nombre: "Demo" }), JSON.stringify({ perfil: "Revisor", nombre: "" })]) {
      window.sessionStorage.setItem(SESSION_KEY, raw);
      expect(() => browserDemoSession.load()).toThrow("perfil temporal");
    }
  });
});