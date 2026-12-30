-- Add label column so a rider-named stop ("Tea break") persists.
ALTER TABLE "stops" ADD COLUMN "label" TEXT NOT NULL DEFAULT '';
