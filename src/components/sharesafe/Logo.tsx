import { ShieldCheck } from "lucide-react";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-lg bg-brand-gradient text-navy">
        <ShieldCheck className="size-5" strokeWidth={2.25} />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        ShareSafe <span className="text-emerald">AI</span>
      </span>
    </span>
  );
}
