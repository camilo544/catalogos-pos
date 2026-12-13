"use client";

import { useState } from "react";
import { EmailAuthProvider, type MultiFactorError, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/auth";
import { useOwner } from "@/components/auth/AuthProvider";
import { FormMessage, buttonClass } from "@/components/auth/AuthShell";
import PasswordInput from "@/components/auth/PasswordInput";
import { useFeedback } from "@/components/panel/feedback";
import { revokeOthers } from "@/lib/sessions";
import SessionsList from "./SessionsList";
import TwoFactorSettings from "./TwoFactorSettings";
import MfaCodeModal from "@/components/auth/MfaCodeModal";
import { isMfaRequired } from "@/lib/mfa";

const MIN = 8;

export default function AccountTab() {
  const owner = useOwner();
  const { toast, confirm: ask } = useFeedback();
  const [refresh, setRefresh] = useState(0);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mfaError, setMfaError] = useState<MultiFactorError | null>(null); // con 2FA, reautenticar pide el código

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (next.length < MIN) return setError(`La nueva contraseña debe tener al menos ${MIN} caracteres`);
    if (next !== confirm) return setError("Las contraseñas nuevas no coinciden");
    const user = auth.currentUser;
    if (!user) return;
    setLoading(true);
    try {
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(owner.email, current));
      await applyNewPassword();
    } catch (err) {
      if (isMfaRequired(err)) setMfaError(err);
      else setError(authErrorMessage(err));
    } finally { setLoading(false); }
  }

  async function applyNewPassword() {
    await updatePassword(auth.currentUser!, next);
    await revokeOthers().catch(() => {}); // cierra el resto de sesiones registradas
    toast.success("Contraseña actualizada. Se cerró la sesión en tus otros dispositivos");
    setRefresh((n) => n + 1);
    setCurrent(""); setNext(""); setConfirm("");
  }

  async function onMfaDone() {
    setMfaError(null);
    try { await applyNewPassword(); } catch (err) { setError(authErrorMessage(err)); }
  }

  async function closeOthers() {
    if (!(await ask({ title: "Cerrar las demás sesiones", message: "Se cerrará la sesión en todos tus otros dispositivos. Esta quedará abierta.", confirmText: "Cerrar las demás", danger: true }))) return;
    try { const { revoked } = await revokeOthers(); toast.success(revoked ? `Se cerraron ${revoked} sesión(es)` : "No había otras sesiones"); setRefresh((n) => n + 1); } catch (e) { toast.error((e as Error).message); }
  }

  const label = "mb-1 block text-sm font-medium text-gray-700";
  return (
    <div className="space-y-6">
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div>
            <h2 className="font-semibold text-ink">Tu cuenta</h2>
            <p className="mt-1 text-sm text-gray-600">Correo de acceso: <strong className="text-ink">{owner.email}</strong></p>
          </div>
          <form onSubmit={onSubmit} className="space-y-4">
            <h3 className="text-sm font-semibold text-ink">Cambiar contraseña</h3>
            <div><label htmlFor="cur" className={label}>Contraseña actual</label><PasswordInput id="cur" required autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} disabled={loading} /></div>
            <div><label htmlFor="new" className={label}>Nueva contraseña</label><PasswordInput id="new" required minLength={MIN} autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} disabled={loading} /><p className="mt-1 text-xs text-gray-600">Mínimo {MIN} caracteres.</p></div>
            <div><label htmlFor="conf" className={label}>Repite la nueva contraseña</label><PasswordInput id="conf" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={loading} /></div>
            {error && <FormMessage kind="error">{error}</FormMessage>}
            <button type="submit" disabled={loading} className={buttonClass}>{loading ? "Guardando…" : "Cambiar contraseña"}</button>
          </form>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6"><TwoFactorSettings /></div>
      </div>
      <div className="max-w-3xl space-y-6 rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
        <SessionsList refreshKey={refresh} />
        <button type="button" onClick={closeOthers} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">Cerrar sesión en los demás dispositivos</button>
      </div>
      {mfaError && <MfaCodeModal mfaError={mfaError} onSuccess={onMfaDone} onCancel={() => setMfaError(null)} />}
    </div>
  );
}
