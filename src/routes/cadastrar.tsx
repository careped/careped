import { SignUp } from "@clerk/tanstack-react-start";
import { createFileRoute } from "@tanstack/react-router";

import { AuthShell } from "@/components/auth-shell";

export const Route = createFileRoute("/cadastrar")({
  ssr: false,
  component: () => (
    <AuthShell>
      <SignUp routing="hash" signInUrl="/entrar" forceRedirectUrl="/pacientes" />
    </AuthShell>
  ),
});
