import { Link } from "@tanstack/react-router";
import { ScanSearch } from "lucide-react";

import { Button } from "@/components/ui/button";

import { Logo } from "./Logo";

const NAV = [
  { to: "/scanner", label: "Scanner" },
  { to: "/redact", label: "Redact" },
  { to: "/report", label: "Report" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-navy-border bg-navy text-navy-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link to="/" aria-label="ShareSafe AI home" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="flex items-center gap-0.5 sm:gap-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-2.5 py-2 text-sm font-medium text-navy-muted transition-colors hover:text-navy-foreground sm:px-3"
              activeProps={{ className: "bg-navy-raised text-navy-foreground" }}
            >
              {item.label}
            </Link>
          ))}
          <Button asChild variant="hero" size="sm" className="ml-2 hidden md:inline-flex">
            <Link to="/scanner">
              <ScanSearch />
              Scan an Image
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
