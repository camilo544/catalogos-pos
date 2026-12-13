"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signInWithEmailAndPassword, type MultiFactorError } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage, clearSessionId } from "@/lib/auth";
import { AuthShell, FormMessage, buttonClass, inputClass } from "@/components/auth/AuthShell";
import PasswordInput from "@/components/auth/PasswordInput";
import MfaCodeModal from "@/components/auth/MfaCodeModal";
import { isMfaRequired } from "@/lib/mfa";

function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [mfaError, setMfaError] = useState<MultiFactorError | null>(null);
  const params = useSearchParams();
  const [error, setError] = useState(params.get("error") ?? "");
  const changed = params.get("cambio") === "1";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      clearSessionId(); // un inicio de sesión nuevo es una sesión nueva
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/inicio"); // el guard del panel valida el plan contra el backend
    } catch (err) {
      if (isMfaRequired(err)) setMfaError(err); // pide el código del 2FA
      else setError(authErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <AuthShell title="Iniciar sesión" subtitle="Entra con el correo y la contraseña de tu cuenta">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">Correo</label>
          <input id="email" type="email" autoComplete="email" required className={inputClass}
            value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-gray-700">Contraseña</label>
          <PasswordInput id="password" autoComplete="current-password" required
            value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} />
        </div>
        {changed && !error && <FormMessage kind="ok">Contraseña actualizada. Inicia sesión con la nueva.</FormMessage>}
        {error && <FormMessage kind="error">{error}</FormMessage>}
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? "Ingresando…" : "Iniciar sesión"}
        </button>
      </form>
      {mfaError && (
        <MfaCodeModal
          mfaError={mfaError}
          credentials={{ email: email.trim(), password }}
          onSuccess={() => router.replace("/inicio")} // el guard del panel valida el plan y registra la sesión
          onCancel={() => setMfaError(null)}
        />
      )}
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
