"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  exigirUsuario,
  esDelLaboratorio,
  esPuntoDeVenta,
} from "@/lib/autorizacion";

const esquemaDoctor = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Escriba el nombre del doctor.")
    .max(120, "El nombre es demasiado largo."),
  telefono: z
    .string()
    .trim()
    .min(7, "Escriba un número de teléfono válido.")
    .max(30, "El número de teléfono es demasiado largo."),
});

export type ResultadoDoctorPuntoVenta = {
  error?: string;
  doctor?: {
    id: string;
    nombre: string;
    telefono: string;
  };
};

export async function agregarDoctorPuntoVenta(
  nombre: string,
  telefono: string,
): Promise<ResultadoDoctorPuntoVenta> {
  const usuario = await exigirUsuario();
  if (!esPuntoDeVenta(usuario) && !esDelLaboratorio(usuario)) {
    return {
      error: "Su cuenta no puede agregar doctores asociados aquí.",
    };
  }

  const leido = esquemaDoctor.safeParse({ nombre, telefono });
  if (!leido.success) {
    return { error: leido.error.issues[0].message };
  }

  const doctor = await prisma.doctorPuntoVenta.create({
    data: {
      nombre: leido.data.nombre,
      telefono: leido.data.telefono,
      puntoVentaId: usuario.id,
    },
    select: { id: true, nombre: true, telefono: true },
  });

  revalidatePath("/casos/nuevo");
  revalidatePath("/casos");
  revalidatePath("/");

  return { doctor };
}
