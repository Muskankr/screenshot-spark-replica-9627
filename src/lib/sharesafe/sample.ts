/**
 * Draws a synthetic "student profile" screenshot in the browser.
 * Every value is fictional and the image is clearly labelled DEMO DATA.
 */
export const SAMPLE_FILENAME = "sharesafe-demo-screenshot.png";

const ROWS: [string, string][] = [
  ["Name", "Aarav Mehta"],
  ["Phone", "+91 98765 43210"],
  ["Email", "aarav.mehta@example.com"],
  ["Address", "42 Lakeview Road, Indiranagar"],
  ["", "Bengaluru, Karnataka 560038"],
  ["Student ID", "2026 0481 7735"],
  ["Portal", "https://portal.example.edu/aarav"],
];

export async function createSampleBlob(): Promise<Blob> {
  const width = 1100;
  const height = 720;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser could not create the demo screenshot.");

  const font = (size: number, weight = 400) =>
    `${weight} ${size}px Arial, Helvetica, "Liberation Sans", sans-serif`;

  ctx.fillStyle = "#eef2f6";
  ctx.fillRect(0, 0, width, height);

  // App bar
  ctx.fillStyle = "#101827";
  ctx.fillRect(0, 0, width, 84);
  ctx.fillStyle = "#ffffff";
  ctx.font = font(28, 700);
  ctx.textBaseline = "middle";
  ctx.fillText("Campus Connect", 40, 43);

  // DEMO DATA badge
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(width - 250, 22, 210, 40);
  ctx.fillStyle = "#101827";
  ctx.font = font(22, 700);
  ctx.fillText("DEMO DATA", width - 215, 43);

  // Card
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(40, 116, width - 80, height - 156);
  ctx.strokeStyle = "#d5dce6";
  ctx.lineWidth = 2;
  ctx.strokeRect(40, 116, width - 80, height - 156);

  ctx.fillStyle = "#101827";
  ctx.font = font(34, 700);
  ctx.fillText("Student Profile", 80, 172);
  ctx.fillStyle = "#5b6678";
  ctx.font = font(20);
  ctx.fillText("Fictional sample record for testing ShareSafe AI", 80, 214);

  ctx.fillStyle = "#e3e8ef";
  ctx.fillRect(80, 244, width - 160, 2);

  let y = 292;
  for (const [label, value] of ROWS) {
    if (label) {
      ctx.fillStyle = "#5b6678";
      ctx.font = font(24);
      ctx.fillText(label, 80, y);
    }
    ctx.fillStyle = "#101827";
    ctx.font = font(28);
    ctx.fillText(value, 300, y);
    y += label === "Address" ? 46 : 58;
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("The demo screenshot could not be created."))),
      "image/png",
    );
  });
}
