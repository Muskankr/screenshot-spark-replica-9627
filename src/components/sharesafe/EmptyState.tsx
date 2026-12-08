import { Link } from "@tanstack/react-router";
import { ImageUp } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-input bg-card px-6 py-14 text-center shadow-card">
      <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent text-accent-foreground">
        <ImageUp className="size-6" />
      </span>
      <h2 className="mt-5 text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
      <Button asChild className="mt-6">
        <Link to="/scanner">Go to the scanner</Link>
      </Button>
    </div>
  );
}
