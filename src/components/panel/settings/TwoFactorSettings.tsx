"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { disableMfa, finishEnroll, isMfaEnabled, newRecoveryCodes, remainingCodes, startEnroll } from "@/lib/mfa";
import { inputClass, buttonClass } from "@/components/auth/AuthShell";
import { useFeedback } from "@/components/panel/feedback";

type Enroll = Awaited<ReturnType<typeof startEnroll>> & { qr: string };
const outline = "rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50";

function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const text = codes.join("\n");
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([`Códigos de recuperación\n\n${text}\n`], { type: "text/plain" }));
    a.download = "codigos-de-recuperacion.txt";
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-amber-700">Guárdalos en un lugar seguro</p>
      <p className="text-xs text-gray-600">Si pierdes tu celular, con uno de estos códigos podrás entrar. Cada uno sirve una sola vez y no volverán a mostrarse.</p>
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-4 font-mono text-sm text-ink">{codes.map((c) => <span key={c}>{c}</span>)}</div>
      <div className="flex gap-2">
        <button type="button" className={outline} onClick={async () => { await navigator.clipboard.writeText(text); setCopied(true); }}>{copied ? "Copiado" : "Copiar"}</button>
        <button type="button" className={outline} onClick={download}>Descargar</button>
      </div>
      <button type="button" onClick={onDone} className={buttonClass}>Ya los guardé</button>
    </div>
  );
}

/** Verificación en dos pasos (app autenticadora): activar con QR, códigos de recuperación y desactivar. */
export default function TwoFactorSettings() {
  const { toast, confirm: ask } = useFeedback();
  const [enabled, setEnabled] = useState(isMfaEnabled); // el panel solo se muestra con sesión iniciada
  const [enroll, setEnroll] = useState<Enroll | null>(null);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { if (enabled) remainingCodes().then(setRemaining).catch(() => {}); }, [enabled, codes]);

  async function run(fn: () => Promise<void>, fail: (e: unknown) => string) {
    setError(""); setBusy(true);
    try { await fn(); } catch (e) { setError(fail(e)); } finally { setBusy(false); }
  }
  const failMsg = (fallback: string) => (e: unknown) =>
    (e as { code?: string }).code === "auth/requires-recent-login" ? "Por seguridad, cierra sesión, vuelve a entrar e inténtalo de nuevo." : (e as Error).message || fallback;

  const start = () => run(async () => {
    const s = await startEnroll();
    setEnroll({ ...s, qr: await QRCode.toDataURL(s.uri, { width: 160, margin: 1 }) });
  }, failMsg("No se pudo iniciar la activación"));

  const confirmEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => { setCodes(await finishEnroll(enroll!.secret, code)); setEnabled(true); setEnroll(null); setCode(""); }, () => "Código incorrecto");
  };

  async function disable() {
    if (!(await ask({ title: "Desactivar verificación en dos pasos", message: "Tu cuenta quedará protegida solo con la contraseña.", confirmText: "Desactivar", danger: true }))) return;
    run(async () => { await disableMfa(); setEnabled(false); setRemaining(null); toast.success("Verificación en dos pasos desactivada"); }, failMsg("No se pudo desactivar"));
  }
  async function regenerate() {
    if (!(await ask({ title: "Generar códigos nuevos", message: "Los códigos anteriores dejarán de funcionar.", confirmText: "Generar", danger: false }))) return;
    run(async () => setCodes(await newRecoveryCodes()), failMsg("No se pudieron generar los códigos"));
  }

  return (
    <div className="space-y-3">
      <div>
        <h3 className="text-sm font-semibold text-ink">Verificación en dos pasos</h3>
        <p className="mt-1 text-xs text-gray-600">Al iniciar sesión te pediremos un código de 6 dígitos de una app como Google Authenticator o Authy. Es opcional.</p>
      </div>
      {codes ? <RecoveryCodes codes={codes} onDone={() => setCodes(null)} />
      : enroll ? (
        <form onSubmit={confirmEnroll} className="space-y-3">
          <p className="text-sm text-ink">1. Escanea el código con tu app de autenticación.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={enroll.qr} alt="Código QR para la app de autenticación" width={160} height={160} className="rounded-lg border border-gray-200" />
          <p className="break-all text-xs text-gray-600">¿No puedes escanear? Clave: <span className="font-mono">{enroll.secret.secretKey}</span></p>
          <p className="text-sm text-ink">2. Escribe el código de 6 dígitos que muestra la app.</p>
          <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="000000" className={`${inputClass} w-40 text-center font-mono tracking-widest`} />
          <div className="flex gap-2">
            <button type="submit" disabled={busy || code.length !== 6} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">Activar</button>
            <button type="button" className={outline} onClick={() => { setEnroll(null); setCode(""); setError(""); }}>Cancelar</button>
          </div>
        </form>
      ) : enabled ? (
        <div className="space-y-2">
          <p className="text-sm text-green-700">Activada{remaining !== null ? ` · ${remaining} códigos de recuperación disponibles` : ""}</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={outline} disabled={busy} onClick={regenerate}>Generar códigos nuevos</button>
            <button type="button" className={outline} disabled={busy} onClick={disable}>Desactivar</button>
          </div>
        </div>
      ) : (
        <button type="button" disabled={busy} onClick={start} className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">Activar</button>
      )}
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    </div>
  );
}
