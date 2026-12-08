import { CATEGORY_META } from "@/lib/sharesafe/categories";
import type { Box, Detection } from "@/lib/sharesafe/types";
import { cn } from "@/lib/utils";

export function boxStyle(box: Box, width: number, height: number) {
  return {
    left: `${(box.x / width) * 100}%`,
    top: `${(box.y / height) * 100}%`,
    width: `${(box.w / width) * 100}%`,
    height: `${(box.h / height) * 100}%`,
  };
}

interface Props {
  detections: Detection[];
  width: number;
  height: number;
  selectedIds?: string[];
  onToggle?: (id: string) => void;
  interactive?: boolean;
}

/** Highlights only. Actual redaction happens on the canvas, never with these overlays. */
export function DetectionBoxes({
  detections,
  width,
  height,
  selectedIds,
  onToggle,
  interactive = true,
}: Props) {
  return (
    <>
      {detections.map((d) => {
        const meta = CATEGORY_META[d.category];
        const selected = selectedIds ? selectedIds.includes(d.id) : true;
        const className = cn(
          "absolute -m-0.5 box-content rounded-sm border-2 p-0.5 transition-colors",
          meta.box,
          selected ? meta.boxSelected : "border-dashed",
        );
        const style = boxStyle(d.box, width, height);
        if (!onToggle) return <div key={d.id} className={className} style={style} />;
        return (
          <button
            key={d.id}
            type="button"
            className={cn(className, "cursor-pointer", !interactive && "pointer-events-none")}
            style={style}
            aria-pressed={selected}
            aria-label={`${meta.label}: ${d.text}. ${selected ? "Will be redacted" : "Will stay visible"}`}
            title={`${meta.label}: ${d.text}`}
            onClick={() => onToggle(d.id)}
          />
        );
      })}
    </>
  );
}
