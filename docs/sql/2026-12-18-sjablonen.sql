-- Gesprekstool: sjablonen, telefoonnummer op het profiel en woordcorrecties.
-- Draai dit in de Supabase SQL Editor VOORDAT de nieuwe code live gaat.
-- De oude code blijft gewoon werken met deze kolommen erbij.

ALTER TABLE "Report" ADD COLUMN IF NOT EXISTS "template" TEXT NOT NULL DEFAULT 'kennismaking';

ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "phone" TEXT;

CREATE TABLE IF NOT EXISTS "WordCorrection" (
  "id" TEXT NOT NULL,
  "wrong" TEXT NOT NULL,
  "correct" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "WordCorrection_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "WordCorrection_wrong_key" ON "WordCorrection"("wrong");
