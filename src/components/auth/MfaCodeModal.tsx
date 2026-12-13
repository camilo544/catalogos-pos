"use client";

import { useState } from "react";
import { signInWithEmailAndPassword, type MultiFactorError, type UserCredential } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { recoverWithCode, resolveMfaSignIn } from "@/lib/mfa";
import { buttonClass, inputClass } from "./AuthShell";

interface Props {
  mfaError: MultiFactorError;
  /** Con email y contraseña se habilita "usar un código de recuperación". */
  credentials?: { email: string; password: string };
  onSuccess: (credential: UserCredential) => void | Promise<void>;
  onCancel: () => void;
}

// Pide el código de la app autenticadora cuando Firebase exige el segundo factor.
export default function MfaCodeModal({ mfaError, credentials, onSuccess, onCancel }: Props) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [recovering, setRecovering] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (!recovering) {
        await onSuccess(await resolveMfaSignIn(mfaError, code));
      } else {
        await recoverWithCode(credentials!.email, credentials!.password, code);
        // El segundo factor ya se quitó: se entra de nuevo con la contraseña.
        await onSuccess(await signInWithEmailAndPassword(auth, credentials!.email, credentials!.password));
      }
    } catch (err) {
      const tooMany = (err as { status?: number }).status === 429 || (err as { code?: string }).code === "auth/too-many-requests";
      setError(tooMany ? "Demasiados intentos. Intenta más tarde." : recovering ? "Código de recuperación incorrecto" : "Código incorrecto");
      setCode("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="panel-ui fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl bg-white p-6 text-center shadow-xl">
        <h2 className="text-lg font-semibold text-ink">Verificación en dos pasos</h2>
        <p className="mb-4 mt-2 text-sm text-gray-600">
          {recovering
            ? "Ingresa uno de tus códigos de recuperación. Al usarlo se desactivará la verificación en dos pasos y podrás volver a activarla."
            : "Ingresa el código de 6 dígitos de tu app de autenticación."}
        </p>
        <input
          value={code}
          onChange={(e) => setCode(recovering ? e.target.value : e.target.value.replace(/\D/g, "").slice(0, 6))}
          inputMode={recovering ? "text" : "numeric"}
          autoComplete="one-time-code"
          placeholder={recovering ? "XXXXX-XXXXX" : "000000"}
          autoFocus
          className={`${inputClass} text-center font-mono text-lg uppercase tracking-widest`}
        />
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
        <button type="submit" disabled={busy || (recovering ? !code.trim() : code.length !== 6)} className={`${buttonClass} mt-4`}>
          {busy ? "Verificando…" : recovering ? "Usar código" : "Verificar"}
        </button>
        {credentials && (
          <button type="button" onClick={() => { setRecovering(!recovering); setCode(""); setError(""); }} className="mt-3 block w-full text-sm text-brand-700 underline">
            {recovering ? "Volver al código de la app" : "¿Sin tu celular? Usa un código de recuperación"}
          </button>
        )}
        <button type="button" onClick={onCancel} className="mt-3 text-sm text-gray-500 underline">Cancelar</button>
      </form>
    </div>
  );
}
