import { Link, useNavigate } from "@tanstack/react-router";
import { Check, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/sharesafe/session";
import { cn } from "@/lib/utils";

const STEPS = [
  { to: "/scanner", label: "Scan" },
  { to: "/redact", label: "Redact" },
  { to: "/report", label: "Report" },
] as const;

export function WorkflowBar({ current }: { current: 0 | 1 | 2 }) {
  const { image, clearSession } = useSession();
  const navigate = useNavigate();

  return (
    <div className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <ol className="flex items-center gap-1 text-sm sm:gap-2">
          {STEPS.map((step, i) => (
            <li key={step.to} className="flex items-center gap-1 sm:gap-2">
              {i > 0 && <span aria-hidden className="h-px w-4 bg-border sm:w-8" />}
              <Link
                to={step.to}
                aria-current={i === current ? "step" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full py-1 pl-1 pr-3 font-medium transition-colors",
                  i === current
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid size-6 place-items-center rounded-full text-xs font-semibold",
                    i < current && "bg-primary text-primary-foreground",
                    i === current && "bg-primary text-primary-foreground",
                    i > current && "border border-border bg-background",
                  )}
                >
                  {i < current ? <Check className="size-3.5" /> : i + 1}
                </span>
                {step.label}
              </Link>
            </li>
          ))}
        </ol>
        {image && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              clearSession();
              void navigate({ to: "/scanner" });
            }}
          >
            <Trash2 />
            Delete image &amp; results
          </Button>
        )}
      </div>
    </div>
  );
}
