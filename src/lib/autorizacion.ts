import "server-only";
import { redirect } from "next/navigation";
import { usuarioActual, type UsuarioEnSesion } from "@/lib/sesion";
import type { Rol } from "@/generated/prisma/enums";

/**
 * Quién puede hacer qué (SKILL.md O-1).
 *
 * Tres roles en toda la plataforma:
 *   - ADMIN: administración general, invitaciones y autorizaciones.
 *   - LABORATORIO: quienes fabrican las piezas (admisión, diseño, taller y calidad).
 *   - CLINICA: dentistas y clínicas que escanean, piden piezas y aprueban diseños.
 */

export const VERSION_AVISO_PRIVACIDAD = "2026-01";

export const ROLES_DEL_LABORATORIO: Rol[] = ["ADMIN", "LABORATORIO"];

export const ROLES_DE_LA_CLINICA: Rol[] = ["CLINICA", "PUNTO_VENTA"];

export function esDelLaboratorio(usuario: UsuarioEnSesion) {
  return ROLES_DEL_LABORATORIO.includes(usuario.rol);
}

export function esDeLaClinica(usuario: UsuarioEnSesion) {
  return ROLES_DE_LA_CLINICA.includes(usuario.rol);
}

export function esPuntoDeVenta(usuario: UsuarioEnSesion) {
  return usuario.rol === "PUNTO_VENTA";
}

export function esAdmin(usuario: UsuarioEnSesion) {
  return usuario.rol === "ADMIN";
}

/** La clínica y punto de venta aprueban los diseños de sus casos (O-1). */
export function puedeAprobarDisenos(usuario: UsuarioEnSesion) {
  return usuario.rol === "CLINICA" || usuario.rol === "PUNTO_VENTA";
}

/** Clínica, punto de venta y administración ven facturación (O-1). */
export function puedeVerFacturacion(usuario: UsuarioEnSesion) {
  return (
    usuario.rol === "CLINICA" ||
    usuario.rol === "PUNTO_VENTA" ||
    usuario.rol === "ADMIN"
  );
}

/** Administración invita a cualquier rol; una clínica puede invitar a colegas de su clínica. */
export function puedeInvitar(usuario: UsuarioEnSesion) {
  return usuario.rol === "ADMIN" || usuario.rol === "CLINICA";
}

/** A qué roles puede invitar cada quien. No existe registro abierto. */
export function rolesQuePuedeInvitar(usuario: UsuarioEnSesion): Rol[] {
  if (usuario.rol === "ADMIN") {
    return ["ADMIN", "LABORATORIO", "CLINICA", "PUNTO_VENTA"];
  }
  if (usuario.rol === "CLINICA") return ["CLINICA"];
  return [];
}

export function puedeMoverEtapas(usuario: UsuarioEnSesion) {
  return esDelLaboratorio(usuario);
}

// ------------------------------------------------------------------ guardas

/**
 * Exige sesión. Si falta el aviso de privacidad, lo pide antes que nada:
 * queda registrado con fecha y versión al primer ingreso (O-1).
 */
export async function exigirUsuario(): Promise<UsuarioEnSesion> {
  const usuario = await usuarioActual();
  if (!usuario) redirect("/entrar");

  // Entró con la contraseña temporal de la administración: primero elige su
  // contraseña.
  if (usuario.debeCambiarContrasena) redirect("/cambiar-contrasena");

  if (usuario.avisoPrivacidadVersion !== VERSION_AVISO_PRIVACIDAD) {
    redirect("/aviso-de-privacidad");
  }

  return usuario;
}

export async function exigirRol(roles: Rol[]): Promise<UsuarioEnSesion> {
  const usuario = await exigirUsuario();
  if (!roles.includes(usuario.rol)) redirect("/");
  return usuario;
}

export async function exigirLaboratorio(): Promise<UsuarioEnSesion> {
  return exigirRol(ROLES_DEL_LABORATORIO);
}

/** Para las pantallas de administración, como /usuarios. */
export async function exigirAdmin(): Promise<UsuarioEnSesion> {
  return exigirRol(["ADMIN"]);
}

/**
 * El filtro con el que un usuario puede ver casos.
 * Una clínica nunca ve casos de otra; punto de venta ve solo los casos que
 * creó para sus doctores asociados; el laboratorio y administración los ven todos.
 */
export function filtroDeCasos(usuario: UsuarioEnSesion) {
  if (esDelLaboratorio(usuario)) return {};
  if (usuario.rol === "PUNTO_VENTA") {
    return {
      creadoPorId: usuario.id,
      doctorPuntoVentaId: { not: null },
    };
  }
  if (usuario.clinicaId) return { clinicaId: usuario.clinicaId };
  return { doctorId: usuario.id };
}