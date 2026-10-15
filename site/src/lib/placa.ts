// Placeholder de figura: dice qué láminas ocupará la imagen final (BLUEPRINT §4.2, §1.3).
export const placa = (texto: string, nota = ''): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600">` +
      `<rect width="900" height="600" fill="#f4f1ea"/>` +
      `<rect x="24" y="24" width="852" height="552" fill="none" stroke="#4a4743" stroke-width="2"/>` +
      `<text x="450" y="${nota ? 292 : 310}" font-family="monospace" font-size="30" fill="#1d1c1a" text-anchor="middle">${texto}</text>` +
      (nota ? `<text x="450" y="336" font-family="monospace" font-size="20" fill="#4a4743" text-anchor="middle">${nota}</text>` : '') +
      `</svg>`,
  )}`;
