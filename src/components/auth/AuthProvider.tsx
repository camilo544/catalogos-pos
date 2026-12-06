"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import FlystockLoader from "@/components/ui/FlystockLoader";
import ChangeTemporaryPassword from "./ChangeTemporaryPassword";
import { authErrorMessage, fetchOwner, getSessionId, type Owner } from "@/lib/auth";
import { registerSession } from "@/lib/sessions";

type State =
  | { status: "loading" }
  | { status: "in"; owner: Owner };

const OwnerContext = createContext<Owner | null>(null);
export const useOwner = () => {
  const owner = useContext(OwnerContext);
  if (!owner) throw new Error("useOwner fuera de AuthProvider");
  return owner;
};

/** Guard del panel: sin sesión → /iniciar; sin plan de Catálogos → /iniciar con mensaje. */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      if (!user) return router.replace("/iniciar");
      try {
        const owner = await fetchOwner(user);
        if (!getSessionId() && !owner.isTemporaryPassword) await registerSession().catch(() => {}); // sin la migración en el backend, el panel funciona igual
        setState({ status: "in", owner });
      } catch (err) {
        await signOut(auth);
        router.replace(`/iniciar?error=${encodeURIComponent(authErrorMessage(err))}`);
      }
    });
  }, [router]);

  if (state.status === "loading") {
    return <FlystockLoader variant="full" />;
  }
  if (state.owner.isTemporaryPassword) return <ChangeTemporaryPassword owner={state.owner} />;
  return <OwnerContext.Provider value={state.owner}>{children}</OwnerContext.Provider>;
}
