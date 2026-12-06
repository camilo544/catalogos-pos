"use client";

import { useState } from "react";
import Modal from "@/components/panel/Modal";
import { useFeedback } from "@/components/panel/feedback";
import { downloadChannelsTemplate, importChannels, validateChannelsExcel, type BulkValidation } from "@/lib/panel";

/** Carga masiva en tres pasos: plantilla → archivo y previsualización → confirmar. Solo se importan las filas válidas. */
export default function BulkImportModal({ parentId, onClose, onDone }: { parentId: string; onClose: () => void; onDone: () => void }) {
  const { toast, confirm } = useFeedback();
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState("");
  const [result, setResult] = useState<BulkValidation | null>(null);

  async function template() {
    setBusy(true);
    try { await downloadChannelsTemplate(parentId); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  async function pick(f?: File) {
    if (!f) return;
    setBusy(true); setResult(null); setFile(f.name);
    try { setResult(await validateChannelsExcel(parentId, f)); } catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  async function run() {
    if (!result?.validChannels.length) return;
    setBusy(true);
    try {
      const r = await importChannels(parentId, result.validChannels);
      if (r.failed.length) toast.error(`Se agregaron ${r.created} afiliados; ${r.failed.length} fallaron (${r.failed[0].name}: ${r.failed[0].error})`);
      else toast.success(`Se agregaron ${r.created} afiliados`);
      onDone();
    } catch (e) { toast.error((e as Error).message); setBusy(false); }
  }

  async function close() {
    if (result?.validChannels.length && !busy && !(await confirm({ title: "Cerrar sin importar", message: "Aún no se ha agregado ningún afiliado del archivo.", confirmText: "Cerrar", cancelText: "Volver", danger: true }))) return;
    onClose();
  }

  const step = "text-sm font-semibold text-ink";
  return (
    <Modal title="Carga masiva de afiliados" onClose={close} size="lg">
      <ol className="space-y-6">
        <li>
          <p className={step}>1. Descarga la plantilla</p>
          <p className="mt-1 text-sm text-gray-600">Llénala con el nombre y el WhatsApp de cada afiliado (con indicativo, por ejemplo +573001234567).</p>
          <button type="button" disabled={busy} onClick={template} className="mt-3 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-ink hover:bg-gray-50 disabled:opacity-50">Descargar plantilla</button>
        </li>
        <li>
          <p className={step}>2. Sube el archivo</p>
          <label className="mt-3 inline-block cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-ink hover:bg-gray-50">
            {file || "Elegir archivo Excel"}
            <input type="file" accept=".xlsx,.xls" className="hidden" disabled={busy} onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
          </label>
          {busy && !result && <p className="mt-3 text-sm text-gray-600">Revisando el archivo…</p>}
        </li>
        {result && (
          <li>
            <p className={step}>3. Revisa y confirma</p>
            <p className="mt-1 text-sm text-gray-700"><strong className="text-green-800">{result.validChannels.length}</strong> filas válidas · <strong className={result.errors.length ? "text-red-700" : "text-gray-700"}>{result.errors.length}</strong> con errores</p>
            {result.errors.length > 0 && (
              <ul className="mt-3 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900">
                {result.errors.map((e, i) => <li key={i}>Fila {e.row} ({e.column}): {e.error}</li>)}
              </ul>
            )}
            {result.validChannels.length > 0 && (
              <ul className="mt-3 max-h-40 divide-y divide-gray-100 overflow-y-auto rounded-lg border border-gray-200 text-sm">
                {result.validChannels.map((c) => <li key={c.row} className="flex justify-between gap-3 px-3 py-2"><span className="truncate text-ink">{c.name}</span><span className="shrink-0 text-gray-600">{c.whatsappNumber}</span></li>)}
              </ul>
            )}
            <div className="mt-4 flex justify-end">
              <button type="button" disabled={busy || !result.validChannels.length} onClick={run} className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{busy ? "Importando…" : `Agregar ${result.validChannels.length} afiliados`}</button>
            </div>
            {result.errors.length > 0 && result.validChannels.length > 0 && <p className="mt-2 text-xs text-gray-600">Las filas con errores no se importan; corrígelas en el archivo y súbelo de nuevo.</p>}
          </li>
        )}
      </ol>
    </Modal>
  );
}
