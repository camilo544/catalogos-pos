"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LuPlus, LuSearch } from "react-icons/lu";
import { useFeedback } from "@/components/panel/feedback";
import FeatureGate from "@/components/panel/FeatureGate";
import PageHeader, { EmptyState, primaryBtn } from "@/components/panel/PageHeader";
import BannerModal from "@/components/panel/catalog/BannerModal";
import EditCatalogModal from "@/components/panel/catalog/EditCatalogModal";
import AddParentModal from "@/components/panel/network/AddParentModal";
import AffiliateCard from "@/components/panel/network/AffiliateCard";
import AffiliateModal from "@/components/panel/network/AffiliateModal";
import BulkImportModal from "@/components/panel/network/BulkImportModal";
import ParentCard from "@/components/panel/network/ParentCard";
import { inputClass } from "@/components/auth/AuthShell";
import FlystockLoader from "@/components/ui/FlystockLoader";
import type { Catalog } from "@/lib/catalogs";
import { deleteChannel, getChannelGroups, getParents, removeParent, type Channel, type ChannelGroup } from "@/lib/panel";

type Tab = "catalogos" | "afiliados";
type Modal =
  | { k: "parent" } | { k: "edit"; c: Catalog } | { k: "banner"; c: Catalog } | { k: "bulk"; id: string }
  | { k: "affiliate"; parentId?: string; channel?: Channel };

function Network() {
  const { toast, confirm } = useFeedback();
  const [parents, setParents] = useState<Catalog[] | null>(null);
  const [groups, setGroups] = useState<ChannelGroup[]>([]);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<Tab>("catalogos");
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<Modal | null>(null);

  const load = useCallback(() => Promise.all([getParents(), getChannelGroups()])
    .then(([p, g]) => { setError(""); setParents(p); setGroups(g); })
    .catch((e: Error) => { setParents((cur) => cur ?? []); setError(e.message); }), []);
  useEffect(() => { load(); }, [load]);

  const done = () => { setModal(null); load(); };
  const channelsOf = (id: string) => groups.find((g) => g.parentId === id)?.channels ?? [];
  const total = groups.reduce((n, g) => n + g.channels.length, 0);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groups.map((g) => ({ ...g, channels: q ? g.channels.filter((c) => c.name.toLowerCase().includes(q)) : g.channels })).filter((g) => g.channels.length);
  }, [groups, search]);

  async function removeNetworkCatalog(p: Catalog) {
    const n = channelsOf(p.id).length;
    if (!(await confirm({
      title: "Eliminar catálogo de la red",
      message: <>Se eliminará <strong>{p.publicName || p.name}</strong>{n ? <> y sus <strong>{n} afiliados</strong></> : null}. Sus enlaces dejarán de funcionar y no se puede deshacer. Tus productos no se borran.</>,
      confirmText: "Eliminar todo", danger: true,
    }))) return;
    try { await removeParent(p.id); toast.success("Catálogo eliminado de la red"); await load(); } catch (e) { toast.error((e as Error).message); }
  }

  async function removeAffiliate(c: Channel) {
    if (!(await confirm({ title: "Eliminar afiliado", message: <>¿Deseas eliminar a <strong>{c.name}</strong>? Su enlace dejará de funcionar.</>, confirmText: "Eliminar", danger: true }))) return;
    try { await deleteChannel(c.id); toast.success("Afiliado eliminado"); await load(); } catch (e) { toast.error((e as Error).message); }
  }

  if (parents === null) return <FlystockLoader size="large" label="Cargando tu red de ventas…" className="py-24" />;

  const addParentBtn = <button onClick={() => setModal({ k: "parent" })} className={primaryBtn}><LuPlus className="h-4 w-4" /> Nuevo catálogo para la red</button>;
  if (!parents.length) {
    return (
      <>
        {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
        <EmptyState title="Aún no tienes una red de ventas" text="Elige un catálogo con todos tus productos para que tus afiliados vendan desde él. Cada uno tendrá su propio enlace y recibirá los pedidos en su WhatsApp." action={addParentBtn} />
        {modal?.k === "parent" && <AddParentModal current={[]} onClose={() => setModal(null)} onDone={done} />}
      </>
    );
  }

  return (
    <div className="space-y-6">
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <div role="tablist" aria-label="Secciones" className="flex gap-6 border-b border-gray-200 text-sm">
        {([["catalogos", "Catálogos", parents.length], ["afiliados", "Afiliados", total]] as const).map(([id, label, n]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`-mb-px flex items-center gap-2 border-b-2 pb-3 font-medium ${tab === id ? "border-brand-600 text-ink" : "border-transparent text-gray-500 hover:text-ink"}`}>
            {label}<span className={`rounded-full px-2 py-0.5 text-xs ${tab === id ? "bg-brand-50 text-brand-700" : "bg-gray-100 text-gray-600"}`}>{n}</span>
          </button>
        ))}
      </div>

      {tab === "catalogos" && (
        <>
          <div className="flex justify-end">{addParentBtn}</div>
          <ul className="columns-1 gap-4 md:columns-2 xl:columns-3 2xl:columns-4">
            {parents.map((p) => (
              <ParentCard key={p.id} parent={p} affiliates={channelsOf(p.id).length}
                onAddAffiliate={() => setModal({ k: "affiliate", parentId: p.id })} onBulk={() => setModal({ k: "bulk", id: p.id })}
                onEdit={() => setModal({ k: "edit", c: p })} onBanner={() => setModal({ k: "banner", c: p })} onDelete={() => removeNetworkCatalog(p)} />
            ))}
          </ul>
        </>
      )}

      {tab === "afiliados" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-56 flex-1 sm:max-w-sm">
              <LuSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" aria-hidden />
              <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar afiliado por nombre" aria-label="Buscar afiliado" className={`${inputClass} py-2 pl-9`} />
            </div>
            <button onClick={() => setModal({ k: "affiliate", parentId: parents[0].id })} className={primaryBtn}><LuPlus className="h-4 w-4" /> Nuevo afiliado</button>
          </div>
          {!total ? <EmptyState title="Aún no tienes afiliados" text="Agrégalos uno a uno o con la carga masiva desde la pestaña Catálogos." />
            : !filtered.length ? <p className="py-10 text-center text-sm text-gray-600">Ningún afiliado coincide con “{search}”.</p>
            : filtered.map((g) => (
              <section key={g.parentId} aria-label={g.parentName}>
                <h2 className="mb-3 text-sm font-semibold text-gray-700">{g.parentName} <span className="font-normal text-gray-500">({g.channels.length})</span></h2>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(18rem,1fr))] gap-3">
                  {g.channels.map((c) => <AffiliateCard key={c.id} channel={c} onEdit={() => setModal({ k: "affiliate", parentId: g.parentId, channel: c })} onDelete={() => removeAffiliate(c)} />)}
                </ul>
              </section>
            ))}
        </div>
      )}

      {modal?.k === "parent" && <AddParentModal current={parents} onClose={() => setModal(null)} onDone={done} />}
      {modal?.k === "edit" && <EditCatalogModal catalog={modal.c} onClose={() => setModal(null)} onSaved={done} />}
      {modal?.k === "banner" && <BannerModal catalog={modal.c} onClose={() => setModal(null)} onSaved={done} />}
      {modal?.k === "bulk" && <BulkImportModal parentId={modal.id} onClose={() => setModal(null)} onDone={done} />}
      {modal?.k === "affiliate" && <AffiliateModal parents={parents} parentId={modal.parentId} channel={modal.channel} onClose={() => setModal(null)} onSaved={done} />}
    </div>
  );
}

export default function RedPage() {
  return (
    <main className="w-full px-5 py-8 sm:px-8 lg:py-10 2xl:px-12">
      <PageHeader title="Red de ventas" description="Afiliados que venden desde tus catálogos, cada uno con su enlace y su WhatsApp." />
      <FeatureGate flag="hasResellerChannels" title="Red de ventas"><Network /></FeatureGate>
    </main>
  );
}
