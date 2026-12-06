"use client";

import { useEffect, useState } from "react";
import { useFeedback } from "@/components/panel/feedback";
import { disablePush, enablePush, pushState, type PushState } from "@/lib/push";

interface InstallEvent extends Event { prompt: () => Promise<void> }

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

export default function NotificationsTab() {
  const { toast } = useFeedback();
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [ios, setIos] = useState(false);

  useEffect(() => {
    pushState().then((st) => { setState(st); setInstalled(isStandalone()); setIos(isIos()); });
    const onPrompt = (e: Event) => { e.preventDefault(); setInstall(e as InstallEvent); };
    const onInstalled = () => { setInstalled(true); setInstall(null); };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => { window.removeEventListener("beforeinstallprompt", onPrompt); window.removeEventListener("appinstalled", onInstalled); };
  }, []);

  async function toggle() {
    setBusy(true);
    try {
      if (state === "on") { await disablePush(); toast.success("Notificaciones desactivadas en este dispositivo"); }
      else { await enablePush(); toast.success("Notificaciones activadas en este dispositivo"); }
      setState(await pushState());
    } catch (e) { toast.error((e as Error).message); setState(await pushState()); } finally { setBusy(false); }
  }

  const btn = "rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50";
  const primary = "rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50";
  return (
    <div className="max-w-xl space-y-6 rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
      <section>
        <h2 className="font-semibold text-ink">Avisos de pedidos</h2>
        <p className="mt-1 text-sm text-gray-600">Recibe una notificación en este dispositivo cada vez que un cliente haga un pedido, incluso con la app cerrada. Actívalo en cada dispositivo donde quieras los avisos.</p>
        {state === null ? null : state === "unsupported" ? (
          <p className="mt-3 text-sm text-gray-600">{ios && !installed ? "En iPhone primero instala la app (abajo) y ábrela desde el ícono para poder activar los avisos." : "Este navegador no permite notificaciones."}</p>
        ) : state === "denied" ? (
          <p className="mt-3 text-sm text-gray-600">Bloqueaste las notificaciones de este sitio. Permítelas desde los ajustes del navegador y vuelve aquí.</p>
        ) : (
          <button onClick={toggle} disabled={busy} className={`mt-3 ${state === "on" ? btn : primary}`}>{busy ? "Un momento…" : state === "on" ? "Desactivar en este dispositivo" : "Activar notificaciones"}</button>
        )}
      </section>
      <hr className="border-gray-200" />
      <section>
        <h2 className="font-semibold text-ink">Instalar la app</h2>
        <p className="mt-1 text-sm text-gray-600">Ábrela desde el ícono de tu pantalla de inicio, sin barra del navegador.</p>
        {installed ? <p className="mt-3 text-sm text-gray-600">Ya estás usando la app instalada.</p>
          : install ? <button onClick={() => install.prompt()} className={`mt-3 ${primary}`}>Instalar</button>
          : <p className="mt-3 text-sm text-gray-600">{ios ? "En Safari toca Compartir y luego “Agregar a inicio”." : "Usa la opción “Instalar app” o “Agregar a pantalla de inicio” del menú de tu navegador."}</p>}
      </section>
    </div>
  );
}
