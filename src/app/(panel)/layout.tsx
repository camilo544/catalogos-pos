import AuthProvider from "@/components/auth/AuthProvider";
import FeedbackProvider from "@/components/panel/feedback";
import PanelShell from "@/components/panel/PanelShell";
import PwaRegister from "@/components/panel/PwaRegister";
import type { Viewport } from "next";

export const viewport: Viewport = { themeColor: "#001634" };

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <FeedbackProvider>
        <PwaRegister />
        <PanelShell>{children}</PanelShell>
      </FeedbackProvider>
    </AuthProvider>
  );
}
