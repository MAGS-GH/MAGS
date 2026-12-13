import { CanvasTexture, SRGBColorSpace } from "three";

type Context = CanvasRenderingContext2D;
type Point = [number, number];

function texture(width: number, height: number, paint: (ctx: Context) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas textures are unavailable");
  paint(ctx);
  const result = new CanvasTexture(canvas);
  result.colorSpace = SRGBColorSpace;
  result.anisotropy = 4;
  return result;
}

// Build one outline from square pixels so the whole icon casts a single glow.
function pixels(ctx: Context, weight: number, ...points: Point[]) {
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const dx = points[i][0] - x;
    const dy = points[i][1] - y;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    for (let j = 0; j <= steps; j++) {
      ctx.rect(x + Math.round(dx * j / steps), y + Math.round(dy * j / steps), weight, weight);
    }
  }
}

function displayIcon(ctx: Context, label: string) {
  if (!label || label === "Ny besked") {
    pixels(ctx, 2, [0, 2], [2, 0], [28, 0], [30, 2], [30, 18], [28, 20], [2, 20], [0, 18], [0, 2]);
    pixels(ctx, 2, [1, 2], [14, 12], [16, 12], [29, 2]);
    pixels(ctx, 2, [1, 18], [10, 11]);
    pixels(ctx, 2, [29, 18], [20, 11]);
    pixels(ctx, 2, [-8, 5], [-5, 5]);
    pixels(ctx, 2, [-12, 10], [-5, 10]);
    pixels(ctx, 2, [-7, 15], [-5, 15]);
  } else if (label === "Sag oprettet") {
    pixels(ctx, 2, [0, 18], [0, 2], [2, 0], [10, 0], [14, 4], [28, 4], [30, 6], [30, 18], [28, 20], [2, 20], [0, 18]);
    pixels(ctx, 2, [1, 8], [29, 8]);
    pixels(ctx, 2, [20, 14], [22, 16], [26, 12]);
  } else if (label === "Bekræftet") {
    pixels(ctx, 4, [2, 9], [10, 17], [26, 1]);
  } else {
    pixels(ctx, 2, [3, 5], [5, 3], [25, 3], [27, 5], [27, 18], [25, 20], [5, 20], [3, 18], [3, 5]);
    pixels(ctx, 2, [3, 9], [27, 9]);
    for (const x of [9, 21]) pixels(ctx, 2, [x, 0], [x, 5]);
    for (const x of [9, 15, 21]) ctx.rect(x, 14, 2, 2);
  }
  for (const [x, y] of [[37, 1], [-4, -2], [35, 18]]) {
    pixels(ctx, 1, [x - 1, y], [x + 1, y]);
    pixels(ctx, 1, [x, y - 1], [x, y + 1]);
  }
  ctx.rect(33, 6, 1, 1);
  ctx.rect(40, 15, 1, 1);
}

function display(label: string) {
  return texture(1024, 660, (ctx) => {
    ctx.beginPath();
    ctx.roundRect(0, 0, 1024, 660, 58);
    ctx.clip();
    const glass = ctx.createRadialGradient(512, 310, 65, 512, 310, 570);
    glass.addColorStop(0, "#30231c");
    glass.addColorStop(0.66, "#191917");
    glass.addColorStop(1, "#0b0c0c");
    ctx.fillStyle = glass;
    ctx.fillRect(0, 0, 1024, 660);
    // Repeat one phosphor dot instead of rasterising thousands of tiny paths.
    const tile = document.createElement("canvas");
    tile.width = tile.height = 12;
    const dot = tile.getContext("2d");
    if (dot) {
      dot.fillStyle = "rgba(255, 195, 126, .105)";
      dot.arc(6, 6, 2.2, 0, Math.PI * 2);
      dot.fill();
      ctx.fillStyle = ctx.createPattern(tile, "repeat") ?? "transparent";
      ctx.fillRect(0, 0, 1024, 660);
    }

    ctx.save();
    ctx.translate(label ? 512 : 548, label ? 237 : 330);
    const pitch = label ? 13 : 18;
    ctx.scale(pitch, pitch);
    ctx.translate(-16, -11);
    ctx.beginPath();
    displayIcon(ctx, label);
    ctx.fillStyle = "#ff8433";
    ctx.shadowColor = "#ff4800";
    ctx.shadowBlur = 34;
    ctx.fill();
    ctx.restore();

    if (label) {
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ffb25d";
      ctx.shadowColor = "#ff5300";
      ctx.shadowBlur = 26;
      ctx.font = label.startsWith("10") ? 'bold 154px "Courier New", monospace' : 'bold 100px "Courier New", monospace';
      ctx.fillText(label, 512, 510);
      ctx.restore();
    }
    ctx.fillStyle = "rgba(0, 0, 0, .13)";
    for (let y = 0; y < 660; y += 6) ctx.fillRect(0, y, 1024, 1.5);
    const gloss = ctx.createLinearGradient(0, 0, 245, 660);
    gloss.addColorStop(0, "rgba(255, 254, 241, .14)");
    gloss.addColorStop(0.48, "rgba(255, 254, 241, .035)");
    gloss.addColorStop(0.482, "transparent");
    ctx.fillStyle = gloss;
    ctx.fillRect(0, 0, 1024, 660);
  });
}

function receipt(time: string) {
  return texture(600, 756, (ctx) => {
    const ink = "#211f1a";
    ctx.fillStyle = "#fffaec";
    ctx.fillRect(0, 0, 600, 756);
    ctx.save();
    ctx.translate(300, 203);
    ctx.fillStyle = "#ff6721";
    ctx.beginPath();
    ctx.arc(0, 0, 137, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(7, 7);
    ctx.fillStyle = ink;
    ctx.beginPath();
    pixels(ctx, 5, [-14, -3], [-6, 5], [9, -10]);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = ink;
    if (time) {
      ctx.textAlign = "center";
      ctx.font = "bold 55px Arial, sans-serif";
      ctx.fillText("Aftale bekræftet", 300, 428);
      ctx.font = 'bold 54px "Courier New", monospace';
      ctx.fillText("Onsdag " + time, 300, 500);
    } else {
      ctx.fillRect(74, 390, 452, 24);
      ctx.fillRect(74, 439, 365, 19);
      ctx.fillRect(74, 482, 227, 19);
    }
    for (let x = 74; x < 526; x += 31) ctx.fillRect(x, 552, 18, 5);
    const widths = "2122112221222122211131222211323113212133111231223112221321312331112";
    const unit = 452 / [...widths].reduce((sum, digit) => sum + Number(digit), 0);
    let x = 74;
    for (let i = 0; i < widths.length; i++) {
      const width = Number(widths[i]) * unit;
      if (i % 2 === 0) ctx.fillRect(x, 596, width, 87);
      x += width;
    }
  });
}

export function workshopSurfaces() {
  const displays = ["", "Ny besked", "Sag oprettet", "10.00", "10.30", "Bekræftet"].map(display);
  const receipts = ["", "10.00", "10.30"].map(receipt);
  return {
    displays,
    receipts,
    dispose() {
      for (const surface of [...displays, ...receipts]) surface.dispose();
    },
  };
}
