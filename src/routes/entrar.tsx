import { SignIn } from "@clerk/tanstack-react-start";
import { createFileRoute } from "@tanstack/react-router";

import { AuthShell } from "@/components/auth-shell";

export const Route = createFileRoute("/entrar")({
  ssr: false,
  component: () => (
    <AuthShell>
      {/* ponytail: routing="hash" evita rotas splat só para o fluxo do Clerk. */}
      <SignIn routing="hash" signUpUrl="/cadastrar" forceRedirectUrl="/pacientes" />
    </AuthShell>
  ),
});
