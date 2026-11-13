import { UserButton } from "@clerk/tanstack-react-start";
import { Link, useRouterState } from "@tanstack/react-router";
import { Calculator, Settings, Users } from "lucide-react";

import carepedLogo from "@/assets/careped-logo.png";
import { cn } from "@/lib/utils";

export function AppHeader() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const navItem = (to: string, label: string, Icon: typeof Users) => {
    const active = pathname === to || pathname.startsWith(`${to}/`);
    return (
      <Link
        to={to}
        className={cn(
          "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
          active
            ? "bg-primary text-primary-foreground"
            : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        )}
      >
        <Icon className="h-4 w-4" />
        <span className="hidden sm:inline">{label}</span>
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Link to="/pacientes" className="flex items-center gap-2">
          <img src={carepedLogo} alt="CarePed" className="h-auto w-28 shrink-0 sm:w-40" />
        </Link>

        <nav className="flex items-center gap-1.5">
          {navItem("/pacientes", "Pacientes", Users)}
          {navItem("/calculadoras", "Calculadoras", Calculator)}
          {navItem("/padroes", "Padrões", Settings)}
        </nav>

        <UserButton />
      </div>
    </header>
  );
}
