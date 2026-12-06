import { useState } from "react";
import { useFeedback } from "@/components/panel/feedback";

/** Guardado compartido por las pestañas: aviso de éxito/error y estado "guardando". */
export function useSave() {
  const { toast } = useFeedback();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  async function run(fn: () => Promise<void>, success = "Cambios guardados") {
    setSaving(true); setError("");
    try { await fn(); toast.success(success); }
    catch (e) { setError((e as Error).message); toast.error((e as Error).message); }
    finally { setSaving(false); }
  }
  const message = error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null;
  return { saving, run, message, reset: () => setError("") };
}
