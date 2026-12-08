import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { detectSensitive } from "./detection";
import { runOcr } from "./ocr";
import { createSampleBlob, SAMPLE_FILENAME } from "./sample";
import type { Box, Detection, ManualBox, RedactionStyle } from "./types";

export const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export function validateImageFile(file: { type: string; size: number }): string | null {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    return "Unsupported file type. Please choose a PNG, JPG, JPEG or WEBP image.";
  }
  if (file.size > MAX_FILE_BYTES) return "This image is larger than 10 MB. Please choose a smaller file.";
  if (file.size === 0) return "This file is empty.";
  return null;
}

export interface LoadedImage {
  url: string;
  name: string;
  type: string;
  size: number;
  width: number;
  height: number;
  isDemo: boolean;
  element: HTMLImageElement;
}

export type ScanState =
  | { status: "idle" }
  | { status: "scanning"; stage: string; progress: number }
  | { status: "error"; message: string }
  | {
      status: "done";
      detections: Detection[];
      text: string;
      wordCount: number;
      confidence: number | null;
    };

interface Snapshot {
  selectedIds: string[];
  manual: ManualBox[];
}

export interface ExportRecord {
  detectionIds: string[];
  manualCount: number;
  style: RedactionStyle;
  filename: string;
}

interface SessionValue {
  image: LoadedImage | null;
  loading: boolean;
  loadError: string | null;
  scan: ScanState;
  detections: Detection[];
  selectedIds: string[];
  manual: ManualBox[];
  style: RedactionStyle;
  canUndo: boolean;
  exported: ExportRecord | null;
  /** Regions that will be burned into the export, in image pixels. */
  activeBoxes: Box[];
  loadFile: (file: File) => Promise<void>;
  loadDemo: () => Promise<void>;
  startScan: () => Promise<void>;
  toggleDetection: (id: string) => void;
  setAllSelected: (selected: boolean) => void;
  addManual: (box: Box) => void;
  removeManual: (id: string) => void;
  undo: () => void;
  resetRedactions: () => void;
  setStyle: (style: RedactionStyle) => void;
  recordExport: (filename: string) => void;
  clearSession: () => void;
}

const SessionContext = createContext<SessionValue | null>(null);

function decode(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("This image could not be read. It may be corrupted."));
    img.src = url;
  });
}

/** Holds the image and results in memory only; nothing is persisted or uploaded. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [image, setImage] = useState<LoadedImage | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [scan, setScan] = useState<ScanState>({ status: "idle" });
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [manual, setManual] = useState<ManualBox[]>([]);
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [style, setStyle] = useState<RedactionStyle>("solid");
  const [exported, setExported] = useState<ExportRecord | null>(null);
  const runId = useRef(0);
  const manualCounter = useRef(0);
  const urlRef = useRef<string | null>(null);

  const resetResults = useCallback(() => {
    runId.current += 1;
    setScan({ status: "idle" });
    setSelectedIds([]);
    setManual([]);
    setHistory([]);
    setExported(null);
  }, []);

  const clearSession = useCallback(() => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
    setImage(null);
    setLoadError(null);
    setLoading(false);
    setStyle("solid");
    resetResults();
  }, [resetResults]);

  const loadBlob = useCallback(
    async (blob: Blob, name: string, isDemo: boolean) => {
      const url = URL.createObjectURL(blob);
      try {
        const element = await decode(url);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        resetResults();
        setImage({
          url,
          name,
          type: blob.type,
          size: blob.size,
          width: element.naturalWidth,
          height: element.naturalHeight,
          isDemo,
          element,
        });
      } catch (err) {
        URL.revokeObjectURL(url);
        throw err;
      }
    },
    [resetResults],
  );

  const loadFile = useCallback(
    async (file: File) => {
      const problem = validateImageFile(file);
      if (problem) {
        setLoadError(problem);
        return;
      }
      setLoadError(null);
      setLoading(true);
      try {
        await loadBlob(file, file.name, false);
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : "This image could not be loaded.");
      } finally {
        setLoading(false);
      }
    },
    [loadBlob],
  );

  const loadDemo = useCallback(async () => {
    setLoadError(null);
    setLoading(true);
    try {
      await loadBlob(await createSampleBlob(), SAMPLE_FILENAME, true);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "The demo screenshot could not be created.");
    } finally {
      setLoading(false);
    }
  }, [loadBlob]);

  const startScan = useCallback(async () => {
    if (!image) return;
    const id = ++runId.current;
    setSelectedIds([]);
    setManual([]);
    setHistory([]);
    setExported(null);
    setScan({ status: "scanning", stage: "Loading OCR engine", progress: 0 });
    try {
      const result = await runOcr(image.element, (p) => {
        if (runId.current === id) setScan({ status: "scanning", stage: p.stage, progress: p.progress });
      });
      if (runId.current !== id) return;
      const detections = detectSensitive(result.lines);
      setSelectedIds(detections.map((d) => d.id));
      setScan({
        status: "done",
        detections,
        text: result.text,
        wordCount: result.wordCount,
        confidence: result.confidence,
      });
    } catch (err) {
      if (runId.current !== id) return;
      console.error(err);
      setScan({
        status: "error",
        message:
          "The scan could not be completed. The OCR engine may have failed to load — check your connection and try again.",
      });
    }
  }, [image]);

  const detections = useMemo(() => (scan.status === "done" ? scan.detections : []), [scan]);

  const remember = useCallback(() => {
    setHistory((h) => [...h, { selectedIds, manual }]);
  }, [selectedIds, manual]);

  const toggleDetection = useCallback(
    (id: string) => {
      remember();
      setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
    },
    [remember],
  );

  const setAllSelected = useCallback(
    (selected: boolean) => {
      remember();
      setSelectedIds(selected ? detections.map((d) => d.id) : []);
    },
    [remember, detections],
  );

  const addManual = useCallback(
    (box: Box) => {
      remember();
      manualCounter.current += 1;
      const id = `m-${manualCounter.current}`;
      setManual((m) => [...m, { id, box }]);
    },
    [remember],
  );

  const removeManual = useCallback(
    (id: string) => {
      remember();
      setManual((m) => m.filter((x) => x.id !== id));
    },
    [remember],
  );

  const undo = useCallback(() => {
    const last = history.at(-1);
    if (!last) return;
    setSelectedIds(last.selectedIds);
    setManual(last.manual);
    setHistory(history.slice(0, -1));
  }, [history]);

  const resetRedactions = useCallback(() => {
    setSelectedIds(detections.map((d) => d.id));
    setManual([]);
    setHistory([]);
    setStyle("solid");
  }, [detections]);

  const recordExport = useCallback(
    (filename: string) => {
      setExported({ detectionIds: selectedIds, manualCount: manual.length, style, filename });
    },
    [selectedIds, manual, style],
  );

  const activeBoxes = useMemo(
    () => [
      ...detections.filter((d) => selectedIds.includes(d.id)).map((d) => d.box),
      ...manual.map((m) => m.box),
    ],
    [detections, selectedIds, manual],
  );

  const value: SessionValue = {
    image,
    loading,
    loadError,
    scan,
    detections,
    selectedIds,
    manual,
    style,
    canUndo: history.length > 0,
    exported,
    activeBoxes,
    loadFile,
    loadDemo,
    startScan,
    toggleDetection,
    setAllSelected,
    addManual,
    removeManual,
    undo,
    resetRedactions,
    setStyle,
    recordExport,
    clearSession,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
