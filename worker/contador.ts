/**
 * GET /api/contador.gif: cuenta regresiva para correos (los correos no ejecutan JavaScript).
 * La imagen se dibuja al pedirla: muestra lo que falta para que suba el precio de lanzamiento
 * y anima los segundos durante 30 segundos.
 */
import { program } from "../src/config/program";

const WIDTH = 400;
const HEIGHT = 110;
const BOX = { width: 88, height: 100, gap: 12, top: 5, left: 6 };
const LABELS = ["DIAS", "HORAS", "MIN", "SEG"];
// Colores: fondo, caja, número, etiqueta.
const PALETTE = [0x040535, 0x4740ff, 0xffffff, 0x2ae5dc];

// Letras de 5x7 puntos; cada número es una fila de 5 bits.
const FONT: Record<string, number[]> = {
  "0": [14, 17, 19, 21, 25, 17, 14], "1": [4, 12, 4, 4, 4, 4, 14], "2": [14, 17, 1, 2, 4, 8, 31],
  "3": [30, 1, 1, 14, 1, 1, 30], "4": [2, 6, 10, 18, 31, 2, 2], "5": [31, 16, 30, 1, 1, 17, 14],
  "6": [6, 8, 16, 30, 17, 17, 14], "7": [31, 1, 2, 4, 8, 8, 8], "8": [14, 17, 17, 14, 17, 17, 14],
  "9": [14, 17, 17, 15, 1, 2, 12], A: [14, 17, 17, 31, 17, 17, 17], D: [30, 17, 17, 17, 17, 17, 30],
  E: [31, 16, 16, 30, 16, 16, 31], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
  I: [14, 4, 4, 4, 4, 4, 14], M: [17, 27, 21, 21, 17, 17, 17], N: [17, 25, 21, 19, 17, 17, 17],
  O: [14, 17, 17, 17, 17, 17, 14], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30],
};

type Frame = { left: number; top: number; width: number; height: number; pixels: Uint8Array };

const fill = (f: Frame, x: number, y: number, w: number, h: number, color: number) => {
  for (let row = y; row < y + h; row++) f.pixels.fill(color, row * f.width + x, row * f.width + x + w);
};

/** Escribe texto centrado en `center`. */
const write = (f: Frame, text: string, center: number, y: number, scale: number, color: number) => {
  let x = Math.round(center - ((text.length * 6 - 1) * scale) / 2);
  for (const char of text) {
    FONT[char].forEach((bits, row) => {
      for (let col = 0; col < 5; col++) {
        if (bits & (16 >> col)) fill(f, x + col * scale, y + row * scale, scale, scale, color);
      }
    });
    x += 6 * scale;
  }
};

const pad = (n: number) => String(n).padStart(2, "0");

export const timeLeft = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
};

const drawBox = (f: Frame, x: number, y: number, value: number, label: string) => {
  // Caja con esquinas redondeadas.
  const r = 14;
  for (let row = 0; row < BOX.height; row++) {
    const edge = Math.min(row, BOX.height - 1 - row);
    const inset = edge < r ? Math.round(r - Math.sqrt(r * r - (r - edge - 0.5) ** 2)) : 0;
    fill(f, x, y + row, BOX.width, 1, 0);
    fill(f, x + inset, y + row, BOX.width - inset * 2, 1, 1);
  }
  write(f, pad(value), x + BOX.width / 2, y + 18, 6, 2);
  write(f, label, x + BOX.width / 2, y + 74, 2, 3);
};

const frame = (left: number, top: number, width: number, height: number): Frame => ({
  left, top, width, height, pixels: new Uint8Array(width * height),
});

const word = (n: number) => [n & 255, (n >> 8) & 255];

/** Datos de un cuadro sin comprimir: códigos de 8 bits y reinicio cada 100 puntos. */
const encode = ({ left, top, width, height, pixels }: Frame) => {
  const codes: number[] = [];
  for (let i = 0; i < pixels.length; i++) {
    if (i % 100 === 0) codes.push(128);
    codes.push(pixels[i]);
  }
  codes.push(129);
  // Control del cuadro (1 segundo, se queda en pantalla) + posición + datos en bloques de 255.
  const out = [0x21, 0xf9, 4, 4, ...word(100), 0, 0, 0x2c, ...word(left), ...word(top), ...word(width), ...word(height), 0, 7];
  for (let i = 0; i < codes.length; i += 255) {
    const block = codes.slice(i, i + 255);
    out.push(block.length, ...block);
  }
  out.push(0);
  return out;
};

export const countdownGif = (msLeft: number, seconds = 30) => {
  const table = Array.from({ length: 128 }, (_, i) => PALETTE[i] ?? 0);
  const bytes = [
    ...[..."GIF89a"].map((c) => c.charCodeAt(0)),
    ...word(WIDTH), ...word(HEIGHT), 0xf6, 0, 0,
    ...table.flatMap((c) => [c >> 16, (c >> 8) & 255, c & 255]),
  ];
  const boxX = (i: number) => BOX.left + i * (BOX.width + BOX.gap);

  let previous: number[] = [];
  for (let second = 0; second < seconds; second++) {
    const values = timeLeft(msLeft - second * 1000);
    // El primer cuadro va completo; luego solo se redibuja desde la primera caja que cambió.
    const from = second === 0 ? 0 : values.findIndex((v, i) => v !== previous[i]);
    const first = from === -1 ? 3 : from;
    const f = second === 0
      ? frame(0, 0, WIDTH, HEIGHT)
      : frame(boxX(first), BOX.top, boxX(3) + BOX.width - boxX(first), BOX.height);
    for (let i = first; i < 4; i++) {
      drawBox(f, boxX(i) - f.left, BOX.top - f.top, values[i], LABELS[i]);
    }
    bytes.push(...encode(f));
    previous = values;
  }
  bytes.push(0x3b);
  return new Uint8Array(bytes);
};

export const handleCountdown = (now: Date = new Date()) =>
  new Response(countdownGif(new Date(program.priceTiers[0].endsAt).getTime() - now.getTime()), {
    headers: { "content-type": "image/gif", "cache-control": "no-store, max-age=0" },
  });
