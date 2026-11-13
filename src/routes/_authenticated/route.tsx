import { RedirectToSignIn, Show } from "@clerk/tanstack-react-start";
import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AppHeader } from "@/components/app-header";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  component: () => (
    // `Show` não renderiza nada enquanto o Clerk carrega — sem piscar a tela de login.
    <Show when="signed-in" fallback={<RedirectToSignIn />}>
      <div className="min-h-screen bg-background">
        <AppHeader />
        <Outlet />
      </div>
    </Show>
  ),
});
