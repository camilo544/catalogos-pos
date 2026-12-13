"use client";

import { useEffect, useState } from "react";
import PageHeader from "@/components/panel/PageHeader";
import AccountTab from "@/components/panel/settings/AccountTab";
import BrandTab from "@/components/panel/settings/BrandTab";
import InfoTab from "@/components/panel/settings/InfoTab";
import NotificationsTab from "@/components/panel/settings/NotificationsTab";
import { getBrand, type BodegaBrand } from "@/lib/panel";

const tabs = [
  { id: "marca", label: "Logo y banner" },
  { id: "info", label: "Información" },
  { id: "avisos", label: "Notificaciones y app" },
  { id: "cuenta", label: "Seguridad" },
] as const;

export default function ConfiguracionPage() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("marca");
  const [brand, setBrand] = useState<BodegaBrand | null>(null);
  const [error, setError] = useState("");

  useEffect(() => { getBrand().then(setBrand).catch((e: Error) => setError(e.message)); }, []);

  return (
    <main className="w-full px-5 py-8 sm:px-8 lg:py-10 2xl:px-12">
      <PageHeader title="Configuración" description="Cómo ven tus clientes tu tienda y el acceso a tu cuenta." />
      <div role="tablist" aria-label="Secciones" className="mb-6 flex gap-6 overflow-x-auto overflow-y-hidden border-b border-gray-200 text-sm">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 font-medium ${tab === t.id ? "border-brand-600 text-ink" : "border-transparent text-gray-500 hover:text-ink"}`}>{t.label}</button>
        ))}
      </div>
      {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
      <div role="tabpanel">
        {tab === "marca" && <BrandTab brand={brand} onChange={setBrand} />}
        {tab === "info" && <InfoTab brand={brand} onChange={setBrand} />}
        {tab === "avisos" && <NotificationsTab />}
        {tab === "cuenta" && <AccountTab />}
      </div>
    </main>
  );
}
