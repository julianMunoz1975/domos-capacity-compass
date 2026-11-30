// @vitest-environment jsdom
// @vitest-environment-options {"url":"http://localhost/"}

import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DomosProvider, useDomos } from "./layout";
import { StudentForm } from "./student-form";
import { seed, STORAGE_KEY } from "@/lib/domos/engine";
import { SESSION_KEY } from "@/lib/domos/browser-storage";

function Probe() {
  const { snapshot, actor, notice, resetDemo, logout } = useDomos();
  return <>
    <output aria-label="cantidad">{snapshot?.alumnos.length ?? "sin datos"}</output>
    <output aria-label="perfil">{actor?.perfil ?? "sin perfil"}</output>
    <output aria-label="aviso">{notice?.text}</output>
    <button onClick={resetDemo}>Restaurar prueba</button>
    <button onClick={logout}>Salir prueba</button>
    {snapshot && <StudentForm initial={null} practiceId="yoga" close={() => {}} />}
  </>;
}
beforeEach(() => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed()));
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ perfil: "Revisor", nombre: "Mar · demo" }));
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("hidratación y estado React ante errores locales", () => {
  it("fallo al restaurar conserva el snapshot React y el snapshot almacenado", () => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    render(<DomosProvider><Probe /></DomosProvider>);
    vi.spyOn(window.Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Cuota"); });
    fireEvent.click(screen.getByText("Restaurar prueba"));
    expect(screen.getByLabelText("cantidad").textContent).toBe("26");
    expect(screen.getByLabelText("aviso").textContent).toContain("Los datos anteriores se conservan");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(raw);
  });
  it("fallo al guardar conserva el formulario, el estado React y el almacenamiento", () => {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify({ perfil: "Operación", nombre: "Sol · demo" }));
    const raw = window.localStorage.getItem(STORAGE_KEY);
    render(<DomosProvider><Probe /></DomosProvider>);
    fireEvent.change(screen.getByLabelText("Nombre y apellido"), { target: { value: "Alumno Sintético" } });
    vi.spyOn(window.Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Cuota"); });
    fireEvent.click(screen.getByRole("button", { name: "Anotar alumno" }));
    expect(screen.getByLabelText("Nombre y apellido")).toHaveValue("Alumno Sintético");
    expect(screen.getByLabelText("cantidad").textContent).toBe("26");
    expect(screen.getByRole("alert").textContent).toContain("Tu borrador y los datos anteriores se conservan");
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe(raw);
  });
  it("fallo de lectura en hidratación es visible y no inventa una semilla", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => { throw new Error("Bloqueado"); });
    render(<DomosProvider><Probe /></DomosProvider>);
    expect(screen.getByLabelText("cantidad").textContent).toBe("sin datos");
    expect(screen.getByLabelText("aviso").textContent).toContain("No se pudieron leer");
  });
  it("fallo al cerrar sesión conserva el perfil y muestra el error", () => {
    render(<DomosProvider><Probe /></DomosProvider>);
    vi.spyOn(Object.getPrototypeOf(window.sessionStorage), "removeItem").mockImplementation(() => { throw new Error("Bloqueado"); });
    fireEvent.click(screen.getByText("Salir prueba"));
    expect(screen.getByLabelText("perfil").textContent).toBe("Revisor");
    expect(screen.getByLabelText("aviso").textContent).toContain("La sesión anterior se conserva");
  });
});