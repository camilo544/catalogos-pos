import { authFetch } from "./auth";

export interface VariantOptionItem { id: string; value: string }
/** Tipo de variante que crea el propio usuario ("Talla", "Color", "Sabor"…). */
export interface VariantType { id: string; name: string; options: VariantOptionItem[] }
/** Qué opciones de cada tipo usa un producto. */
export interface Selection { variantId: string; optionIds: string[] }
export interface ComboOption { variantId: string; optionId: string; value: string }
export interface Combo { id?: string; price: number; variantOptions: ComboOption[] }

export const MAX_COMBINATIONS = 100;

async function check(res: Response, fallback: string) {
  if (res.ok) return res;
  const body = await res.json().catch(() => ({}));
  throw new Error((Array.isArray(body.message) ? body.message.join(", ") : body.message) || fallback);
}

export async function listVariants(bodegaId: string): Promise<VariantType[]> {
  const res = await check(await authFetch(`/variants?bodegaId=${bodegaId}`), "No se pudieron cargar las variantes");
  const data = await res.json();
  return (Array.isArray(data) ? data : []).map((v: VariantType) => ({ id: v.id, name: v.name, options: v.options ?? [] }));
}

export async function createVariant(bodegaId: string, name: string, values: string[]): Promise<void> {
  await check(await authFetch("/variants", { method: "POST", body: JSON.stringify({ name: name.trim(), bodegaId, options: values.map((value) => ({ value })) }) }), "No se pudo crear la variante");
}

export async function addVariantOptions(variantId: string, values: string[]): Promise<void> {
  await check(await authFetch(`/variants/${variantId}/options`, { method: "POST", body: JSON.stringify({ options: values.map((value) => ({ value })) }) }), "No se pudo agregar la opción");
}

const key = (opts: ComboOption[]) => [...opts].sort((a, b) => a.variantId.localeCompare(b.variantId)).map((o) => `${o.variantId}:${o.optionId}`).join("|");

/** Todas las combinaciones posibles (talla × color…). Conserva id y precio de las que ya existían. */
export function buildCombinations(types: VariantType[], selection: Selection[], price: number, existing: Combo[] = []): Combo[] {
  const byKey = new Map(existing.map((c) => [key(c.variantOptions), c]));
  let rows: ComboOption[][] = [[]];
  for (const s of selection) {
    const type = types.find((t) => t.id === s.variantId);
    const opts = (type?.options ?? []).filter((o) => s.optionIds.includes(o.id));
    rows = rows.flatMap((r) => opts.map((o) => [...r, { variantId: s.variantId, optionId: o.id, value: o.value }]));
  }
  return rows.filter((r) => r.length).map((variantOptions) => {
    const prev = byKey.get(key(variantOptions));
    return { ...(prev?.id ? { id: prev.id } : {}), price: prev?.price ?? price, variantOptions };
  });
}

export const combinationCount = (selection: Selection[]) => selection.reduce((n, s) => n * Math.max(s.optionIds.length, 0), selection.length ? 1 : 0);
