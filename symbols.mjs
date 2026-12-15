const symbol = (name, drawing) => Object.freeze({ name, drawing });
const die = (name, faces) => Object.freeze({ name, faces: Object.freeze(faces) });

export const DICE = Object.freeze([
  die('The wild', [
    symbol('Sun', '<circle cx="32" cy="32" r="11"/><path d="M32 6v8m0 36v8M6 32h8m36 0h8M14 14l6 6m24 24 6 6m0-36-6 6M20 44l-6 6"/>'),
    symbol('Moon', '<path d="M46 45A23 23 0 0 1 24 8a23 23 0 1 0 32 30 23 23 0 0 1-10 7Z"/>'),
    symbol('Mountain', '<path d="m5 52 21-38 13 23 8-14 14 29H5Zm13-24 8 6 7-7"/>'),
    symbol('Tree', '<path d="M28 55V40H13l10-13h-7L32 7l16 20h-7l10 13H36v15"/>'),
    symbol('Lightning', '<path d="M35 5 13 35h17l-2 24 23-34H34l1-20Z"/>'),
    symbol('Wave', '<path d="M5 43c10 0 11-27 28-27 12 0 16 11 11 19-4-10-12-9-13-1s12 15 28 11M5 53h54"/>'),
  ]),
  die('The wanderer', [
    symbol('Key', '<circle cx="22" cy="22" r="12"/><path d="m31 31 24 24m-8-8 7-7m-14 0 7-7"/>'),
    symbol('Compass', '<circle cx="32" cy="32" r="23"/><path d="m42 21-6 16-15 6 6-16 15-6Zm-15 6 9 10M32 3v6m0 46v6M3 32h6m46 0h6"/>'),
    symbol('Map', '<path d="m5 15 18-7 18 7 18-7v42l-18 7-18-7-18 7V15Zm18-7v42m18-35v42M12 30l5 4m13-6 5 3m12 6 6 6m0-6-6 6"/>'),
    symbol('Door', '<path d="M13 57V7h38v50M22 57V15l21-4v46M5 57h54M35 34v5"/>'),
    symbol('Boot', '<path d="M15 7h25v28l15 7v12H9V42h6V7Zm9 11h16m-16 9h16M9 46h46"/>'),
    symbol('Signpost', '<path d="M30 7v50M8 14h37l11 9-11 9H8V14Zm22 25H13l-8 7 8 7h17"/>'),
  ]),
  die('The creature', [
    symbol('Cat', '<path d="M12 28V9l15 12h10L52 9v19a23 23 0 1 1-40 0Zm10 8h1m18 0h1m-15 9 5 4 5-4M5 38l14 3M5 48l14-3m26-4 14-3m-14 7 14 3"/>'),
    symbol('Bird', '<path d="M7 43c16 3 19-5 19-14 0-13 18-19 24-7l9 5-10 4c-3 17-22 25-42 12Zm19-9L9 19c18-2 25 3 28 12m6-7h1"/>'),
    symbol('Fish', '<path d="M17 32C28 12 48 12 58 32 48 52 28 52 17 32Zm0 0L5 19v26l12-13Zm26-14c-6 8-6 20 0 28m4-16h1"/>'),
    symbol('Butterfly', '<path d="M32 24C10-4-1 25 24 34-1 43 14 66 32 39c18 27 33 4 8-5C65 25 54-4 32 24Zm0 0v22m-1-24-7-10m9 10 7-10"/>'),
    symbol('Dragon', '<path d="m9 47 12-10-3-15 16 7 8-19 5 12 12 6-12 8-3 17-15-6-13 8-7-8Zm12-10 12 3 8-9M5 14l12 6M8 7l8 6m33 14h1"/>'),
    symbol('Footprint', '<ellipse cx="32" cy="42" rx="13" ry="15"/><ellipse cx="14" cy="23" rx="5" ry="7"/><ellipse cx="28" cy="13" rx="5" ry="7"/><ellipse cx="42" cy="15" rx="5" ry="7"/><ellipse cx="53" cy="27" rx="5" ry="7"/>'),
  ]),
  die('The unknown', [
    symbol('Ghost', '<path d="M12 55V29a20 20 0 0 1 40 0v26l-10-7-10 7-10-7-10 7Zm12-27v7m16-7v7"/>'),
    symbol('UFO', '<ellipse cx="32" cy="32" rx="26" ry="9"/><path d="M18 25a14 14 0 0 1 28 0M18 46l-5 9m19-8v11m14-12 5 9M18 32h1m13 1h1m13-1h1"/>'),
    symbol('Eye', '<path d="M4 32c16-25 40-25 56 0-16 25-40 25-56 0Z"/><circle cx="32" cy="32" r="10"/><circle cx="32" cy="32" r="2"/>'),
    symbol('Crystal', '<path d="m32 5 16 14v27L32 59 16 46V19L32 5Zm0 0v54M16 19l16 8 16-8M16 46l16-9 16 9"/>'),
    symbol('Magic wand', '<path d="m9 55 30-30m-21 4-5-5m33 24 5 5M8 10v9m-4-4h9m38-8v10m-5-5h10M41 8l5 12 13 3-11 8 1 13-11-8-13 4 5-13-8-10 14 1 5-10Z"/>'),
    symbol('Portal', '<ellipse cx="32" cy="32" rx="19" ry="26"/><ellipse cx="32" cy="32" rx="9" ry="17"/><path d="m7 12 4 5m42 30 4 5M3 33h5m48-2h5"/>'),
  ]),
  die('The relic', [
    symbol('Crown', '<path d="M11 45 6 16l17 12 9-20 9 20 17-12-5 29H11Zm0 0v10h42V45"/>'),
    symbol('Sword', '<path d="m16 48 28-34 13-7-4 15-29 34M13 37l18 16M8 56l10-11m-14 7 8 8"/>'),
    symbol('Shield', '<path d="m32 6 22 9v16c0 12-12 22-22 28C22 53 10 43 10 31V15l22-9Zm0 9v32M20 28h24"/>'),
    symbol('Treasure', '<path d="M8 29h48v26H8V29Zm0 0v-8a12 12 0 0 1 12-12h24a12 12 0 0 1 12 12v8M19 9v46m26-46v46M27 29v12h10V29"/>'),
    symbol('Hourglass', '<path d="M13 6h38M13 58h38M18 6c0 15 3 18 14 26-11 8-14 11-14 26m28-52c0 15-3 18-14 26 11 8 14 11 14 26M22 49l10-8 10 8H22Z"/>'),
    symbol('Scroll', '<path d="M15 8h33a9 9 0 0 1 0 18h-3M15 8a8 8 0 0 0 0 16h4V8m0 16v23a9 9 0 0 0 18 0h17a9 9 0 0 1-9 9H28M45 10v37M26 25h11M26 34h11"/>'),
  ]),
  die('The world', [
    symbol('Castle', '<path d="M8 56V23h13v-9h-5V6h14v8h-5v21h14V14h-5V6h14v8h-5v9h13v33H8Zm18 0V43a6 6 0 0 1 12 0v13M12 24v-9m40 9v-9"/>'),
    symbol('Rocket', '<path d="M24 43c-4-20 0-29 8-38 8 9 12 18 8 38H24Zm0-13L13 42v9l11-8m16-13 11 12v9l-11-8M26 51l6 10 6-10"/><circle cx="32" cy="25" r="5"/>'),
    symbol('Sailboat', '<path d="M32 5v38M27 10 8 36h19V10Zm10 5 17 21H37V15ZM6 43h52l-9 12H16L6 43Z"/>'),
    symbol('House', '<path d="m5 29 27-23 27 23M12 24v33h40V24M27 57V40h12v17M19 32h5m19 0h1"/>'),
    symbol('Bridge', '<path d="M5 24h54M12 15v42m40-42v42M12 24c8 21 32 21 40 0M22 24v17m10-17v22m10-22v17M5 57h14m26 0h14"/>'),
    symbol('Planet', '<circle cx="32" cy="32" r="19"/><path d="M15 23C-4 29 2 41 29 42c27 2 43-11 26-19M27 14l-2 9m17 17-2 8"/>'),
  ]),
  die('The feeling', [
    symbol('Heart', '<path d="M32 55 9 33C-5 15 19 1 32 20 45 1 69 15 55 33L32 55Z"/>'),
    symbol('Mask', '<path d="M9 9c15 7 31 7 46 0v22c0 15-13 25-23 28C22 56 9 46 9 31V9Zm10 15 8 5m18-5-8 5M22 40q10 12 20 0"/>'),
    symbol('Handshake', '<path d="m5 22 10-10 13 7 8-3 23 17-8 10-18 13-20-15-8-19Zm23-3-9 12 6 5 12-9m-9 18 11 8m-3-15 11 9M5 22l10 7m34-7 10-7"/>'),
    symbol('Broken heart', '<path d="M28 12c-15-11-31 6-17 22l21 21 21-21C67 18 51 1 36 12l-9 15 11 8-9 9"/>'),
    symbol('Music', '<path d="M25 46V14l29-7v32M25 23l29-7"/><ellipse cx="16" cy="48" rx="9" ry="7"/><ellipse cx="45" cy="41" rx="9" ry="7"/>'),
    symbol('Speech', '<path d="M8 9h48v34H30L15 56V43H8V9Zm10 12h28M18 31h20"/>'),
  ]),
  die('The everyday', [
    symbol('Book', '<path d="M32 15C24 7 13 7 5 11v40c9-4 19-3 27 4 8-7 18-8 27-4V11c-8-4-19-4-27 4Zm0 0v40M13 21l11 2M13 31l11 2m16-10 11-2M40 33l11-2"/>'),
    symbol('Clock', '<circle cx="32" cy="32" r="25"/><path d="M32 16v17l11 7M32 7v3m25 22h-3M32 57v-3M7 32h3"/>'),
    symbol('Letter', '<path d="M5 14h54v37H5V14Zm0 0 27 23 27-23M5 51l17-19m37 19L42 32"/>'),
    symbol('Camera', '<path d="M7 20h12l5-10h16l5 10h12v34H7V20Zm39 8h3"/><circle cx="32" cy="37" r="11"/>'),
    symbol('Umbrella', '<path d="M5 31a27 27 0 0 1 54 0H5Zm27 0v19a8 8 0 0 0 16 0M32 4V1m0 6c-9 7-13 15-13 24M32 7c9 7 13 15 13 24"/>'),
    symbol('Lantern', '<path d="M20 17V9a12 12 0 0 1 24 0v8M16 18h32l5 34H11l5-34ZM8 58h48M23 18v34m18-34v34M28 39l4-13 4 13-4 6-4-6Z"/>'),
  ]),
  die('The twist', [
    symbol('Dice', '<rect x="9" y="9" width="46" height="46" rx="7"/><path d="M21 21h1m20 0h1M31 32h1M21 43h1m20 0h1" stroke-width="6"/>'),
    symbol('Fire', '<path d="M32 5c5 17 21 19 21 34a21 21 0 0 1-42 0c0-7 4-13 10-18-2 12 7 12 9 6s2-16 2-22Zm0 31c-14 13-9 23 0 23s14-10 0-23Z"/>'),
    symbol('Lock', '<rect x="11" y="27" width="42" height="31" rx="4"/><path d="M19 27V17a13 13 0 0 1 26 0v10M32 39v9"/>'),
    symbol('Potion', '<path d="M23 5h18M26 5v19C1 39 8 58 32 58s31-19 6-34V5M17 37h30m-24 9h1m14 4h1"/>'),
    symbol('Storm cloud', '<path d="M17 39a13 13 0 1 1 3-25 17 17 0 0 1 31 8 9 9 0 0 1 0 18H39M30 34 19 49h12l-4 12 17-20H32l-2-7Z"/>'),
    symbol('Gift', '<path d="M6 25h52v12H6V25Zm5 12v21h42V37M27 25v33m10-33v33M32 25C8 27 10 3 23 9c7 3 9 16 9 16Zm0 0C56 27 54 3 41 9c-7 3-9 16-9 16Z"/>'),
  ]),
]);

export function iconMarkup(face, className = '') {
  return `<svg class="${className}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${face.drawing}</svg>`;
}
