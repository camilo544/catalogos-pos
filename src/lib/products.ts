import { authFetch } from "./auth";
import { buildCombinations, type Combo, type Selection, type VariantType } from "./variants";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.flystock.com.co/api";

export const MAX_IMAGES = 8; // shortcut: fijo; cuando haya plan con límite, leerlo del backend
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024; // mismo límite que POST /upload/image

export interface Category {
  id: string;
  name: string;
}

export interface NewProductInput {
  bodegaId: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  imageUrls: string[];
  /** Opcional: producto con variantes (talla, color…), todas con el mismo precio. */
  variants?: { types: VariantType[]; selection: Selection[] };
}

async function check(res: Response, fallback: string) {
  if (res.ok) return res;
  const body = await res.json().catch(() => ({}));
  const msg = Array.isArray(body.message) ? body.message.join(", ") : body.message;
  throw new Error(msg || fallback);
}

export async function getCategories(): Promise<Category[]> {
  const res = await check(await authFetch("/categories?status=active"), "No se pudieron cargar las categorías");
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function createCategory(name: string): Promise<Category> {
  const res = await check(
    await authFetch("/categories", { method: "POST", body: JSON.stringify({ name }) }),
    "No se pudo crear la categoría",
  );
  return res.json();
}

/** Sube una imagen (el backend la comprime) y devuelve su URL pública. */
export async function uploadImage(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`"${file.name}" pesa ${(file.size / 1024 / 1024).toFixed(1)}MB. El máximo es 3MB.`);
  }
  const form = new FormData();
  form.append("file", file);
  const res = await check(await authFetch("/upload/image", { method: "POST", body: form }), `No se pudo subir "${file.name}"`);
  return (await res.json()).publicUrl;
}

/**
 * Sin variantes: producto simple. Con variantes: una combinación por cada mezcla de opciones, todas al mismo precio.
 * Nunca se envía stock (el catálogo no lo controla). La primera imagen es la portada.
 */
export async function createProduct(input: NewProductInput) {
  const variantFields = input.variants
    ? {
        hasVariants: true,
        basePrice: input.price,
        productVariants: input.variants.selection.map((s) => ({ variantId: s.variantId, selectedOptionIds: s.optionIds })),
        combinations: buildCombinations(input.variants.types, input.variants.selection, input.price),
      }
    : { hasVariants: false };
  const res = await check(
    await authFetch("/products", {
      method: "POST",
      body: JSON.stringify({
        bodegaId: input.bodegaId,
        name: input.name.trim(),
        description: input.description.trim() || undefined,
        categoryId: input.categoryId,
        unit: "Unidad",
        price: input.price,
        imageUrl: input.imageUrls[0],
        images: input.imageUrls,
        ...variantFields,
      }),
    }),
    "No se pudo crear el producto",
  );
  return res.json();
}

export interface ProductItem {
  id: string;
  name: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  images?: string[];
  status?: "active" | "inactive";
  /** false = oculto en los catálogos públicos (el POS lo sigue viendo). undefined = backend sin el campo todavía. */
  showInCatalog?: boolean;
  category?: { id: string; name: string } | null;
  hasVariants?: boolean;
  productVariants?: { variantId: string; selectedOptionIds: string[]; variant?: { name: string } }[];
  combinations?: Combo[];
}

export interface ProductPage { data: ProductItem[]; total: number; page: number; limit: number }
export interface ProductFilters { search?: string; status?: "active" | "inactive"; categoryId?: string; page?: number; limit?: number }

// El backend devuelve decimales como string ("25000.00").
const normalize = (p: ProductItem): ProductItem => ({
  ...p,
  price: p.price == null ? undefined : Number(p.price),
  combinations: p.combinations?.map((c) => ({ ...c, price: Number(c.price) })),
});

export async function listProducts(f: ProductFilters = {}): Promise<ProductPage> {
  const q = new URLSearchParams({ page: String(f.page ?? 1), limit: String(f.limit ?? 24) });
  if (f.search) q.set("search", f.search);
  if (f.status) q.set("status", f.status);
  if (f.categoryId) q.set("categoryId", f.categoryId);
  const res = await check(await authFetch(`/products?${q}`), "No se pudieron cargar los productos");
  const body = await res.json();
  return { ...body, data: (body.data ?? []).map(normalize) };
}

export async function getProduct(id: string): Promise<ProductItem> {
  const res = await check(await authFetch(`/products/${id}`), "No se pudo cargar el producto");
  return normalize(await res.json());
}

export type ProductPatch = Partial<{
  name: string; description: string; categoryId: string; price: number; basePrice: number; status: "active" | "inactive"; showInCatalog: boolean; imageUrl: string; images: string[];
  hasVariants: boolean; productVariants: { variantId: string; selectedOptionIds: string[] }[]; combinations: Combo[];
}>;

export async function updateProduct(id: string, patch: ProductPatch): Promise<ProductItem> {
  const res = await check(await authFetch(`/products/${id}`, { method: "PATCH", body: JSON.stringify(patch) }), "No se pudo guardar el cambio");
  return normalize(await res.json());
}

/** Eliminación lógica: el backend conserva el registro (PATCH /products/:id/restore lo recupera). */
export async function deleteProduct(id: string) {
  await check(await authFetch(`/products/${id}`, { method: "DELETE" }), "No se pudo eliminar el producto");
}

/** Copia un producto: datos, variantes y fotos (se vuelven a subir: el backend borra de S3 las fotos que se quitan de un producto, así que compartirlas es peligroso). */
export async function duplicateProduct(id: string, bodegaId: string): Promise<void> {
  const p = await getProduct(id);
  const urls = Array.from(new Set([p.imageUrl, ...(p.images ?? [])].filter(Boolean))) as string[];
  const copies = await Promise.all(urls.map(async (url) => {
    const res = await fetch(`${API_URL}/image-proxy?url=${encodeURIComponent(url)}`);
    if (!res.ok) throw new Error("No se pudo copiar una de las fotos");
    const blob = await res.blob();
    return uploadImage(new File([blob], "copia.jpg", { type: blob.type || "image/jpeg" }));
  }));
  const variants = p.hasVariants && p.productVariants?.length;
  await check(
    await authFetch("/products", {
      method: "POST",
      body: JSON.stringify({
        bodegaId,
        name: `${p.name} (copia)`.slice(0, 120),
        description: p.description || undefined,
        categoryId: p.category?.id,
        unit: "Unidad",
        price: p.price,
        imageUrl: copies[0],
        images: copies,
        ...(variants
          ? {
              hasVariants: true,
              basePrice: p.price,
              productVariants: p.productVariants!.map((v) => ({ variantId: v.variantId, selectedOptionIds: v.selectedOptionIds })),
              combinations: (p.combinations ?? []).map((c) => ({ price: c.price, variantOptions: c.variantOptions })),
            }
          : { hasVariants: false }),
      }),
    }),
    "No se pudo duplicar el producto",
  );
}
