ALTER TYPE "Rol" ADD VALUE IF NOT EXISTS 'PUNTO_VENTA';

CREATE TABLE IF NOT EXISTS "DoctorPuntoVenta" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "puntoVentaId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DoctorPuntoVenta_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "DoctorPuntoVenta_puntoVentaId_idx" ON "DoctorPuntoVenta"("puntoVentaId");

ALTER TABLE "Caso" ADD COLUMN IF NOT EXISTS "doctorPuntoVentaId" TEXT;

CREATE INDEX IF NOT EXISTS "Caso_doctorPuntoVentaId_idx" ON "Caso"("doctorPuntoVentaId");

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'DoctorPuntoVenta_puntoVentaId_fkey'
    ) THEN
        ALTER TABLE "DoctorPuntoVenta" ADD CONSTRAINT "DoctorPuntoVenta_puntoVentaId_fkey"
            FOREIGN KEY ("puntoVentaId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'Caso_doctorPuntoVentaId_fkey'
    ) THEN
        ALTER TABLE "Caso" ADD CONSTRAINT "Caso_doctorPuntoVentaId_fkey"
            FOREIGN KEY ("doctorPuntoVentaId") REFERENCES "DoctorPuntoVenta"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;
