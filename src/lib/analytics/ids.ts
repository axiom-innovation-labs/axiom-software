// IDs públicos dos scripts de analytics. Lidos no build (NEXT_PUBLIC_*).
// Os valores entram em scripts inline, então só passam se tiverem o formato esperado.

const GA_ID = /^G-[A-Z0-9]{4,20}$/;
const PIXEL_ID = /^\d{5,20}$/;

export function parseGaMeasurementId(value: string | undefined): string | null {
  const id = value?.trim().toUpperCase();
  return id && GA_ID.test(id) ? id : null;
}

export function parseMetaPixelId(value: string | undefined): string | null {
  const id = value?.trim();
  return id && PIXEL_ID.test(id) ? id : null;
}
