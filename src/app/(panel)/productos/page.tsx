"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LuPlus, LuSearch } from "react-icons/lu";
import { useFeedback } from "@/components/panel/feedback";
import PageHeader, { EmptyState, primaryBtn } from "@/components/panel/PageHeader";
import EditProductModal from "@/components/panel/product/EditProductModal";
import NewProductModal from "@/components/panel/product/NewProductModal";
import ProductCard from "@/components/panel/product/ProductCard";
import ProductDetail from "@/components/panel/product/ProductDetail";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { inputClass } from "@/components/auth/AuthShell";
import { useOwner } from "@/components/auth/AuthProvider";
import { deleteProduct, duplicateProduct, getCategories, listProducts, type Category, type ProductItem, type ProductPage } from "@/lib/products";

const LIMIT = 24;
const filterClass = "rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-100";

function Productos() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast, confirm } = useFeedback();
  const owner = useOwner();
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<"" | "active" | "inactive">("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);
  const [data, setData] = useState<ProductPage | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState<ProductItem | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [creating, setCreating] = useState(params.get("nuevo") === "1");

  useEffect(() => { getCategories().then(setCategories).catch(() => {}); }, []);
  useEffect(() => { const t = setTimeout(() => { setQ(search.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);

  const load = useCallback(() =>
    listProducts({ search: q, status: status || undefined, categoryId: categoryId || undefined, page, limit: LIMIT })
      .then((d) => { setError(""); setData(d); })
      .catch((e: Error) => { setData({ data: [], total: 0, page: 1, limit: LIMIT }); setError(e.message); }),
  [q, status, categoryId, page]);
  useEffect(() => { load(); }, [load]);

  function openNew() { setCreating(true); }
  function closeNew() { setCreating(false); if (params.get("nuevo")) router.replace("/productos"); }

  async function remove(p: ProductItem) {
    if (!(await confirm({ title: "Eliminar producto", message: <>¿Deseas eliminar <strong>{p.name}</strong>? Dejará de aparecer en tus catálogos.</>, confirmText: "Eliminar", danger: true }))) return;
    try { await deleteProduct(p.id); toast.success("Producto eliminado"); await load(); }
    catch (e) { toast.error((e as Error).message); }
  }

  async function duplicate(p: ProductItem) {
    if (!(await confirm({ title: "Duplicar producto", message: <>Se creará una copia de <strong>{p.name}</strong> con sus fotos, datos y variantes. Después podrás editarla.</>, confirmText: "Duplicar" }))) return;
    toast.success("Duplicando… las fotos pueden tardar unos segundos");
    try { await duplicateProduct(p.id, owner.bodegaId); toast.success("Producto duplicado"); setPage(1); await load(); }
    catch (e) { toast.error((e as Error).message); }
  }

  const add = <button onClick={openNew} className={primaryBtn}><LuPlus className="h-4 w-4" /> Nuevo producto</button>;
  const pages = data ? Math.max(1, Math.ceil(data.total / LIMIT)) : 1;
  const filtered = !!(q || status || categoryId);

  return (
    <main className="w-full px-5 py-8 sm:px-8 lg:py-10 2xl:px-12">
      <PageHeader title="Productos" description={data ? `${data.total} ${data.total === 1 ? "producto" : "productos"}` : "Todo lo que tienes en tu tienda."} action={add} />

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1 sm:max-w-sm">
          <LuSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar por nombre" aria-label="Buscar productos" className={`${inputClass} py-2 pl-9`} />
        </div>
        <select value={status} onChange={(e) => { setStatus(e.target.value as typeof status); setPage(1); }} aria-label="Estado" className={filterClass}>
          <option value="">Todos los estados</option><option value="active">Activos</option><option value="inactive">Inactivos</option>
        </select>
        <select value={categoryId} onChange={(e) => { setCategoryId(e.target.value); setPage(1); }} aria-label="Categoría" className={`${filterClass} max-w-48`}>
          <option value="">Todas las categorías</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

      {data === null ? (
        <FlystockLoader size="large" label="Cargando productos…" className="py-24" />
      ) : data.data.length === 0 && !error ? (
        filtered
          ? <EmptyState title="Sin resultados" text="Ningún producto coincide con tu búsqueda o filtros." />
          : <EmptyState title="Aún no tienes productos" text="Crea el primero y luego agrégalo a un catálogo." action={add} />
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-4">
          {data.data.map((p) => <ProductCard key={p.id} product={p} onView={() => setView(p)} onEdit={() => setEditId(p.id)} onDuplicate={() => duplicate(p)} onDelete={() => remove(p)} />)}
        </ul>
      )}

      {pages > 1 && (
        <nav aria-label="Paginación" className="mt-8 flex items-center justify-center gap-4 text-sm">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-white disabled:opacity-40">Anterior</button>
          <span className="text-gray-600">Página {page} de {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-white disabled:opacity-40">Siguiente</button>
        </nav>
      )}

      {view && <ProductDetail product={view} onClose={() => setView(null)} onEdit={() => { setEditId(view.id); setView(null); }} />}
      {editId && <EditProductModal productId={editId} onClose={() => setEditId(null)} onSaved={load} />}
      {creating && <NewProductModal onClose={closeNew} onCreated={() => { closeNew(); setPage(1); load(); }} />}
    </main>
  );
}

export default function ProductosPage() {
  return <Suspense><Productos /></Suspense>;
}
