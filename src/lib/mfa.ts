import {
  getMultiFactorResolver,
  multiFactor,
  TotpMultiFactorGenerator,
  type MultiFactorError,
  type TotpSecret,
  type UserCredential,
} from "firebase/auth";
import { auth } from "./firebase";
import { API_URL } from "./auth";
import { get } from "./panel";

export const isMfaRequired = (err: unknown): err is MultiFactorError =>
  (err as { code?: string } | null)?.code === "auth/multi-factor-auth-required";

/** Completa el login con el código de 6 dígitos de la app autenticadora. */
export function resolveMfaSignIn(err: MultiFactorError, code: string): Promise<UserCredential> {
  const resolver = getMultiFactorResolver(auth, err);
  const hint = resolver.hints.find((h) => h.factorId === "totp");
  if (!hint) throw new Error("Segundo factor no disponible");
  return resolver.resolveSignIn(TotpMultiFactorGenerator.assertionForSignIn(hint.uid, code));
}

export const isMfaEnabled = () =>
  !!auth.currentUser && multiFactor(auth.currentUser).enrolledFactors.some((f) => f.factorId === "totp");

const post = <T>(path: string, fallback: string) => get<T>(path, fallback, { method: "POST" });

/** Paso 1 de activar: devuelve la clave y el URI para el QR. */
export async function startEnroll(): Promise<{ secret: TotpSecret; uri: string }> {
  const user = auth.currentUser;
  if (!user) throw new Error("Sesión no iniciada");
  await post("/auth/mfa/prepare", "No se pudo iniciar la activación"); // marca el correo verificado (requisito de Firebase)
  await user.reload();
  await user.getIdToken(true);
  const secret = await TotpMultiFactorGenerator.generateSecret(await multiFactor(user).getSession());
  return { secret, uri: secret.generateQrCodeUrl(user.email ?? "", "Flystock Catálogos") };
}

export const newRecoveryCodes = async () => (await post<{ codes: string[] }>("/auth/mfa/recovery-codes", "No se pudieron generar los códigos")).codes;
export const remainingCodes = async () => (await get<{ remaining: number }>("/auth/mfa/recovery-codes", "No se pudo leer los códigos")).remaining;

/** Paso 2: confirma con un código de la app; devuelve los códigos de recuperación (se ven una sola vez). */
export async function finishEnroll(secret: TotpSecret, code: string): Promise<string[]> {
  await multiFactor(auth.currentUser!).enroll(TotpMultiFactorGenerator.assertionForEnrollment(secret, code), "Autenticador");
  return newRecoveryCodes();
}

export async function disableMfa() {
  const user = auth.currentUser!;
  const factor = multiFactor(user).enrolledFactors.find((f) => f.factorId === "totp");
  if (factor) await multiFactor(user).unenroll(factor);
  await get("/auth/mfa/recovery-codes", "", { method: "DELETE" }).catch(() => {});
}

/** Público (aún no hay sesión): contraseña + código de recuperación quitan el segundo factor. */
export async function recoverWithCode(email: string, password: string, code: string) {
  const res = await fetch(`${API_URL}/auth/mfa/recover`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, code }),
  });
  if (!res.ok) throw Object.assign(new Error("Código de recuperación incorrecto"), { status: res.status });
}
