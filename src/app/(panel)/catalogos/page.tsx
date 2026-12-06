"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LuPlus } from "react-icons/lu";
import { useFeedback } from "@/components/panel/feedback";
import PageHeader, { EmptyState, primaryBtn } from "@/components/panel/PageHeader";
import BannerModal from "@/components/panel/catalog/BannerModal";
import CatalogCard from "@/components/panel/catalog/CatalogCard";
import EditCatalogModal from "@/components/panel/catalog/EditCatalogModal";
import NewCatalogModal from "@/components/panel/catalog/NewCatalogModal";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { deleteCatalog, listCatalogs, type Catalog } from "@/lib/catalogs";

function Catalogos() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast, confirm } = useFeedback();
  const [catalogs, setCatalogs] = useState<Catalog[] | null>(null);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(params.get("nuevo") === "1");
  const [edit, setEdit] = useState<Catalog | null>(null);
  const [banner, setBanner] = useState<Catalog | null>(null);

  const load = useCallback(() =>
    listCatalogs().then((c) => { setError(""); setCatalogs(c); }).catch((e: Error) => { setCatalogs([]); setError(e.message); }), []);
  useEffect(() => { load(); }, [load]);

  const closeNew = () => { setCreating(false); if (params.get("nuevo")) router.replace("/catalogos"); };

  async function remove(c: Catalog) {
    if (!(await confirm({
      title: "Eliminar catálogo",
      message: <>¿Deseas eliminar <strong>{c.publicName || c.name}</strong>? Esta acción no se puede deshacer y su enlace dejará de funcionar. Tus productos no se borran.</>,
      confirmText: "Eliminar", danger: true,
    }))) return;
    try { await deleteCatalog(c.id); toast.success("Catálogo eliminado"); await load(); }
    catch (e) { toast.error((e as Error).message); }
  }

  const add = <button onClick={() => setCreating(true)} className={primaryBtn}><LuPlus className="h-4 w-4" /> Nuevo catálogo</button>;

  return (
    <main className="w-full px-5 py-8 sm:px-8 lg:py-10 2xl:px-12">
      <PageHeader title="Catálogos" description={catalogs ? `${catalogs.length} ${catalogs.length === 1 ? "catálogo" : "catálogos"} para compartir con tus clientes` : "Los enlaces que compartes con tus clientes."} action={add} />
      {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}

      {catalogs === null ? <FlystockLoader size="large" label="Cargando catálogos…" className="py-24" />
        : catalogs.length === 0 && !error ? <EmptyState title="Aún no tienes catálogos" text="Un catálogo agrupa productos en un enlace que puedes enviar por WhatsApp." action={add} />
        : (
          <ul className="columns-1 gap-4 md:columns-2 xl:columns-3 2xl:columns-4">
            {catalogs.map((c) => <CatalogCard key={c.id} catalog={c} onEdit={() => setEdit(c)} onBanner={() => setBanner(c)} onDelete={() => remove(c)} />)}
          </ul>
        )}

      {creating && <NewCatalogModal onClose={closeNew} onCreated={() => { closeNew(); load(); }} />}
      {edit && <EditCatalogModal catalog={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
      {banner && <BannerModal catalog={banner} onClose={() => setBanner(null)} onSaved={() => { setBanner(null); load(); }} />}
    </main>
  );
}

export default function CatalogosPage() {
  return <Suspense><Catalogos /></Suspense>;
}
