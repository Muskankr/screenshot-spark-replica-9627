import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";

import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-navy-border bg-navy text-navy-muted">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="text-navy-foreground">
            <Logo />
          </div>
          <p className="mt-3 max-w-sm text-sm leading-relaxed">
            Think Before You Share. A second look at your screenshots before they leave your
            device.
          </p>
        </div>
        <div className="text-sm">
          <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-navy-foreground">
            Product
          </h3>
          <ul className="mt-3 space-y-2">
            <li>
              <Link to="/scanner" className="hover:text-navy-foreground">
                Privacy Scanner
              </Link>
            </li>
            <li>
              <Link to="/redact" className="hover:text-navy-foreground">
                Redaction Workspace
              </Link>
            </li>
            <li>
              <Link to="/report" className="hover:text-navy-foreground">
                Privacy Report
              </Link>
            </li>
          </ul>
        </div>
        <div className="text-sm">
          <h3 className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-widest text-navy-foreground">
            <Lock className="size-3.5" /> Privacy
          </h3>
          <ul className="mt-3 space-y-2 leading-relaxed">
            <li>Images are processed in your browser and are not uploaded.</li>
            <li>Nothing is stored after you close or reset the session.</li>
            <li>Automated detection can miss things. Always review before sharing.</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
