"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { usuarioActual } from "@/lib/sesion";

export async function marcarTutorialVisto() {
  const usuario = await usuarioActual();
  if (!usuario) return;

  await prisma.usuario.update({
    where: { id: usuario.id },
    data: { tutorialVisto: true },
  });

  revalidatePath("/");
}
