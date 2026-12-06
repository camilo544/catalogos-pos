"use client";

import { useState } from "react";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { authFetch, authErrorMessage, type Owner } from "@/lib/auth";
import { AuthShell, FormMessage, buttonClass } from "./AuthShell";
import PasswordInput from "./PasswordInput";

const MIN = 8; // mínimo que exige el backend (ChangePasswordDto)

/** Primer ingreso con contraseña temporal: obliga a definir una propia antes de entrar al panel. */
export default function ChangeTemporaryPassword({ owner }: { owner: Owner }) {
  const router = useRouter();
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (pw.length < MIN) return setError(`La contraseña debe tener al menos ${MIN} caracteres`);
    if (pw !== confirm) return setError("Las contraseñas no coinciden");
    setLoading(true);
    try {
      const res = await authFetch(`/users/${owner.id}/password`, { method: "PATCH", body: JSON.stringify({ newPassword: pw }) });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error((Array.isArray(body.message) ? body.message.join(", ") : body.message) || "No se pudo cambiar la contraseña");
      }
      await signOut(auth); // el token anterior queda obsoleto: se entra de nuevo con la clave nueva
      router.replace("/iniciar?cambio=1");
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : authErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Crea tu contraseña" subtitle="La que recibiste es temporal. Elige una propia para continuar.">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="pw" className="mb-1 block text-sm font-medium text-gray-700">Nueva contraseña</label>
          <PasswordInput id="pw" autoComplete="new-password" required minLength={MIN} value={pw} onChange={(e) => setPw(e.target.value)} disabled={loading} />
          <p className="mt-1 text-xs text-gray-500">Mínimo {MIN} caracteres.</p>
        </div>
        <div>
          <label htmlFor="confirm" className="mb-1 block text-sm font-medium text-gray-700">Repite la contraseña</label>
          <PasswordInput id="confirm" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={loading} />
        </div>
        {error && <FormMessage kind="error">{error}</FormMessage>}
        <button type="submit" disabled={loading} className={buttonClass}>{loading ? "Guardando…" : "Guardar y continuar"}</button>
      </form>
    </AuthShell>
  );
}
