(() => {
  "use strict";

  const WIDTH = 480;
  const HEIGHT = 270;
  const GROUND = 207;
  const cache = new Map();
  const palettes = [
    { sky: ["#181c39", "#202641", "#292d4b", "#363756", "#48415e", "#534966"], ridge: "#343950", far: "#383c51", shadow: "#43485e", snow: "#a7b3b9", ice: "#748da0", light: "#d5d4cb" },
    { sky: ["#1c2746", "#24344e", "#2f425e", "#3b4e68", "#4c5a73", "#66657c"], ridge: "#3b4c65", far: "#40536a", shadow: "#465b71", snow: "#a4b9bf", ice: "#7798aa", light: "#d3d9d4" },
    { sky: ["#282a46", "#333551", "#4b435c", "#655268", "#856378", "#a97d86"], ridge: "#62536b", far: "#655367", shadow: "#5c5768", snow: "#b9bbc1", ice: "#8e9ba8", light: "#e5d9d5" }
  ];

  const facades = [
    { front: "#a16d7c", side: "#69475e", trim: "#c08782", shadow: "#805467", roof: "#533743", tile: "#754757", accent: "#4b625b" },
    { front: "#a37d64", side: "#70565c", trim: "#c5a078", shadow: "#896052", roof: "#514150", tile: "#6d535d", accent: "#64526e" },
    { front: "#726f83", side: "#504b66", trim: "#9d8e96", shadow: "#625875", roof: "#424057", tile: "#5a5270", accent: "#735758" },
    { front: "#ab7463", side: "#72505b", trim: "#d39778", shadow: "#8d5d5c", roof: "#513849", tile: "#6f4757", accent: "#504e68" },
    { front: "#68827d", side: "#4c6069", trim: "#a3a68e", shadow: "#596d6e", roof: "#424959", tile: "#556270", accent: "#8b5a56" }
  ];

  function noise(x, y = 0) {
    let bits = Math.imul(x | 0, 1597334677) ^ Math.imul(y | 0, 3812015801);
    bits = Math.imul(bits ^ (bits >>> 13), 1274126177);
    return ((bits ^ (bits >>> 16)) >>> 0) / 4294967296;
  }

  function box(ctx, color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(x), Math.floor(y), width, height);
  }

  function pixels(ctx, color, vertices) {
    const ys = vertices.filter((_, index) => index % 2);
    const top = Math.floor(Math.min(...ys));
    const bottom = Math.ceil(Math.max(...ys));
    ctx.fillStyle = color;
    for (let y = top; y < bottom; y++) {
      const line = y + 0.5;
      const intersections = [];
      for (let index = 0; index < vertices.length; index += 2) {
        const next = (index + 2) % vertices.length;
        const leftY = vertices[index + 1];
        const rightY = vertices[next + 1];
        if ((leftY <= line && rightY > line) || (rightY <= line && leftY > line)) {
          intersections.push(vertices[index] + (line - leftY) * (vertices[next] - vertices[index]) / (rightY - leftY));
        }
      }
      intersections.sort((a, b) => a - b);
      for (let index = 0; index < intersections.length; index += 2) {
        const left = Math.round(intersections[index]);
        const right = Math.round(intersections[index + 1]);
        ctx.fillRect(left, y, right - left, 1);
      }
    }
  }

  function tile(name, width, height, paint) {
    if (!cache.has(name)) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      paint(ctx);
      cache.set(name, canvas);
    }
    return cache.get(name);
  }

  function repeat(ctx, image, distance, y = 0) {
    let x = -((Math.round(distance) % image.width + image.width) % image.width);
    while (x < WIDTH) {
      ctx.drawImage(image, x, y);
      x += image.width;
    }
  }

  function windowGlass(ctx, x, y, width, height, palette, lit) {
    box(ctx, palette.side, x - 2, y + 1, width + 4, height + 3);
    box(ctx, palette.trim, x - 1, y - 2, width + 2, 2);
    box(ctx, "#473e52", x, y, width, height);
    box(ctx, lit ? "#ce884e" : "#465678", x + 1, y + 1, width - 2, height - 2);
    box(ctx, lit ? "#f5be73" : "#667388", x + 2, y + 2, Math.floor(width / 2), height - 5);
    box(ctx, lit ? "#ffdc97" : "#809098", x + 2, y + 2, 2, 3);
    box(ctx, lit ? "#9a5e48" : "#3c4964", x + Math.floor(width / 2), y + 1, 1, height - 1);
    box(ctx, lit ? "#9a5e48" : "#3c4964", x + 1, y + Math.floor(height / 2), width - 2, 1);
    box(ctx, palette.shadow, x - 3, y + height, width + 6, 3);
    box(ctx, "#bec5c9", x - 2, y + height, width + 4, 1);
  }

  function roof(ctx, x, y, width, rise, palette, seed) {
    const tip = x + Math.round(width * 0.54);
    pixels(ctx, "#3b344a", [x - 3, y + 3, tip, y - rise - 2, x + width + 3, y + 3]);
    pixels(ctx, palette.roof, [x, y, tip, y - rise, x + width, y]);
    for (let row = y - rise + 4; row < y; row += 4) {
      const fraction = (row - y + rise) / rise;
      const left = Math.ceil(tip - (tip - x) * fraction);
      const right = Math.floor(tip + (x + width - tip) * fraction);
      for (let at = left; at < right - 4; at += 6) {
        const shifted = at + Math.floor(noise(at, row + seed) * 3);
        box(ctx, palette.tile, shifted, row, Math.min(4, right - shifted), 1);
        if (noise(at + row, seed) > 0.6) box(ctx, "#857183", shifted, row + 1, 2, 1);
      }
    }
    pixels(ctx, "#869cae", [x - 1, y, tip, y - rise - 2, x + width, y, x + width - 7, y, tip, y - rise + 3, x + 7, y]);
    pixels(ctx, "#bccbd1", [x + 1, y - 1, tip, y - rise - 3, x + width - 1, y - 2, x + width - 6, y - 2, tip - 1, y - rise, x + 8, y - 1]);
    box(ctx, "#3f3549", x - 1, y + 1, width + 3, 3);
    box(ctx, "#897788", x + 2, y + 1, width - 4, 1);
  }

  function houseTop(style, kind) {
    if (kind === "market") return 51 + style * 3;
    if (kind === "river") return 63 + style * 4;
    return 64 + style * 5;
  }

  function house(style, kind) {
    const palette = facades[style];
    return tile(`house-${style}-${kind}`, 148, 166, (ctx) => {
      const top = houseTop(style, kind);
      const wallEnd = 135;
      box(ctx, palette.side, 10, top, 131, 165 - top);
      box(ctx, palette.front, 14, top, 108, 163 - top);
      pixels(ctx, palette.shadow, [122, top, 139, top + 8, 139, 165, 122, 161]);
      box(ctx, palette.trim, 16, top + 5, 2, 155 - top);
      box(ctx, palette.trim, 118, top + 5, 2, 155 - top);
      box(ctx, palette.shadow, 11, top + 5, 112, 3);
      box(ctx, palette.shadow, 14, 110, 108, 2);
      box(ctx, palette.trim, 14, 111, 106, 1);

      for (let line = top + 12; line < 158; line += 5) {
        for (let x = 15 + Math.floor(noise(line, style) * 8); x < 128; x += 7) {
          if (noise(x, line + style) > 0.68) {
            box(ctx, x > 120 ? palette.side : palette.shadow, x, line, 3, 1);
          } else if (noise(x + line, style) > 0.82) {
            box(ctx, palette.trim, x, line + 2, 3, 1);
          }
        }
      }

      box(ctx, palette.shadow, 97, top - 48, 9, 44);
      box(ctx, palette.front, 97, top - 45, 5, 32);
      box(ctx, palette.side, 102, top - 45, 4, 34);
      box(ctx, palette.roof, 95, top - 49, 13, 3);
      box(ctx, "#a9b5c3", 96, top - 50, 11, 2);
      const chimneyTop = top - 44;
      for (let y = chimneyTop + 1; y < chimneyTop + 14; y += 4) {
        box(ctx, palette.side, 97, y, 8, 1);
      }
      roof(ctx, 3, top, 142, kind === "market" ? 47 : kind === "river" ? 37 : 34, palette, style);

      if (kind === "market" || style % 2 === 0) {
        box(ctx, palette.side, 66, top - 17, 15, 17);
        roof(ctx, 63, top - 16, 21, 10, palette, style);
        windowGlass(ctx, 70, top - 12, 7, 9, palette, style === 1);
      }

      const windows = kind === "market" ? [25, 52, 80, 105] : [28, 63, 98];
      for (const [index, x] of windows.entries()) {
        windowGlass(ctx, x, top + 13, kind === "market" ? 10 : 13, 16, palette, (style + index) % 4 !== 2);
        if (kind === "market") windowGlass(ctx, x, top + 35, 10, 13, palette, (index + style) % 3 === 0);
        if (kind === "lane" && (style === 1 || style === 3)) {
          for (const shutter of [x - 5, x + 14]) {
            box(ctx, palette.accent, shutter, top + 14, 4, 14);
            box(ctx, palette.side, shutter, top + 18, 4, 1);
            box(ctx, palette.side, shutter, top + 24, 4, 1);
          }
        }
      }
      windowGlass(ctx, 128, top + 31, 7, 12, { ...palette, trim: palette.shadow }, false);

      if (kind === "market" && style % 2 === 0) {
        for (const x of [23, 54, 86]) windowGlass(ctx, x, 127, 24, 20, palette, x !== 54);
        box(ctx, palette.roof, 19, 118, 95, 4);
        for (let index = 0; index < 12; index++) {
          const x = 17 + index * 8;
          const color = index % 2 ? "#c4ab90" : palette.accent;
          pixels(ctx, color, [x + 2, 120, x + 10, 120, x + 8, 131, x, 131]);
          box(ctx, index % 2 ? "#8f746f" : palette.side, x, 131, 8, 2);
        }
        box(ctx, "#b8bec7", 20, 117, 91, 2);
      } else {
        for (const x of [26, 93]) windowGlass(ctx, x, 125, 16, 17, palette, x === 26 || style > 2);
        box(ctx, palette.trim, 53, 119, 26, 42);
        box(ctx, palette.side, 55, 121, 22, 43);
        box(ctx, palette.accent, 58, 123, 17, 42);
        box(ctx, "#d6975b", 61, 127, 10, 10);
        box(ctx, "#ffcb81", 61, 127, 4, 8);
        box(ctx, palette.side, 65, 127, 2, 10);
        box(ctx, palette.side, 61, 131, 10, 1);
        box(ctx, "#e4b376", 71, 146, 2, 2);
        box(ctx, "#999aad", 54, 160, 25, 3);
        box(ctx, "#bac5cb", 51, 163, 31, 2);
      }

      for (let x = 11; x < wallEnd; x += 5) {
        const depth = 1 + Math.floor(noise(x, style + 77) * 4);
        box(ctx, "#929fb0", x, 165 - depth, 6, depth);
      }

      if (kind === "lane" && style === 3) {
        box(ctx, "#705565", 18, 156, 25, 4);
        box(ctx, "#525e59", 21, 153, 20, 4);
        box(ctx, "#a9b5b6", 22, 152, 8, 2);
        box(ctx, "#b8c2c1", 34, 153, 7, 1);
      }
    });
  }

  function spruce(style, near = true) {
    const width = near ? 52 : 32;
    const height = near ? 96 : 61;
    return tile(`spruce-${style}-${near}`, width, height, (ctx) => {
      const trunk = Math.floor(width / 2);
      const pine = near ? ["#313f51", "#325457", "#466761", "#8ba6a8"] : ["#3b4e63", "#485d70", "#526d79", "#69808d"];
      box(ctx, "#554a5c", trunk - 2, height - 23, 5, 23);
      const branches = 5;
      for (let tier = branches - 1; tier >= 0; tier--) {
        const top = Math.floor(tier * (height / 7));
        const bottom = top + Math.floor(height / 3.9);
        const spread = Math.floor((tier + 2) * (width / 12));
        const right = trunk + (style % 2 ? 2 : 0);
        pixels(ctx, pine[0], [trunk, top, right + spread, bottom + 7, right + 5, bottom + 7, trunk, bottom + 4, trunk - spread, bottom + 7]);
        pixels(ctx, pine[1], [trunk, top + 2, right + spread - 2, bottom + 3, trunk + 4, bottom, trunk - spread + 2, bottom + 4]);
        pixels(ctx, pine[2], [trunk, top + 3, trunk + 4, bottom - 4, trunk - spread + 4, bottom + 1]);
        pixels(ctx, pine[3], [trunk, top + 4, trunk + 4, top + 11, trunk + 1, top + 10, trunk - spread + 5, bottom - 1, trunk - spread + 9, bottom - 7]);
      }
      if (near && style === 2) {
        const lights = ["#d9b06f", "#cd817c", "#99bbb0"];
        for (let i = 0; i < 16; i++) {
          const y = 22 + Math.floor(i * 3.7);
          const range = y * 0.18;
          const x = trunk + (noise(i, 66) * 2 - 1) * range;
          box(ctx, lights[i % 3], x, y, 2, 2);
        }
      }
    });
  }

  function arch(ctx, color, center, top, half, bottom) {
    pixels(ctx, color, [center - half, bottom, center - half, top + half,
      center - half + 2, top + half - 5, center - 3, top + 1, center, top,
      center + 3, top + 1, center + half - 2, top + half - 5,
      center + half, top + half, center + half, bottom]);
  }

  function church() {
    return tile("church-exterior", 287, 207, (ctx) => {
      const stone = { front: "#a37679", side: "#684d64", trim: "#c18e87", shadow: "#825a70", roof: "#594052", tile: "#7e5667" };
      box(ctx, "#674d64", 13, 119, 260, 88);
      box(ctx, "#825f70", 20, 112, 245, 93);
      box(ctx, "#a0777f", 27, 128, 224, 76);
      pixels(ctx, "#60495c", [13, 121, 59, 85, 235, 87, 275, 123]);
      for (let row = 99; row < 123; row += 4) {
        for (let x = 35; x < 255; x += 11) {
          if (noise(x, row) > 0.3) box(ctx, "#825d69", x, row, 7, 1);
        }
      }
      box(ctx, "#aebac4", 21, 120, 249, 3);

      box(ctx, stone.side, 67, 55, 48, 151);
      box(ctx, stone.front, 71, 57, 34, 148);
      box(ctx, stone.trim, 73, 55, 2, 148);
      box(ctx, "#77576b", 100, 58, 7, 146);
      pixels(ctx, "#483a53", [62, 57, 89, 11, 119, 57]);
      pixels(ctx, "#685267", [65, 55, 89, 15, 106, 56]);
      pixels(ctx, "#aea8b6", [65, 53, 89, 13, 85, 25, 71, 53]);
      box(ctx, "#bf9f82", 89, 1, 2, 14);
      box(ctx, "#bf9f82", 85, 5, 10, 2);
      box(ctx, "#675067", 67, 57, 50, 4);
      box(ctx, "#b59ba3", 68, 57, 48, 1);
      arch(ctx, "#54465a", 86, 69, 9, 98);
      arch(ctx, "#685462", 86, 73, 5, 94);
      box(ctx, "#d0a470", 84, 87, 5, 4);
      box(ctx, "#a57868", 83, 91, 7, 2);
      box(ctx, "#684d63", 69, 101, 46, 3);
      box(ctx, "#c19283", 71, 101, 44, 1);
      box(ctx, "#c19283", 71, 117, 44, 2);

      box(ctx, "#9d6c77", 103, 113, 101, 94);
      box(ctx, "#ae7c7e", 108, 111, 87, 93);
      roof(ctx, 94, 113, 117, 50, stone, 31);
      box(ctx, "#c18a80", 108, 118, 3, 86);
      box(ctx, "#855b70", 193, 118, 5, 87);
      for (let row = 127; row < 204; row += 5) {
        for (let x = 17; x < 268; x += 6) {
          if (noise(row, x) > 0.63) box(ctx, x > 110 && x < 195 ? "#966572" : "#71576c", x + (row % 2) * 2, row, 4, 1);
        }
      }

      for (const center of [45, 232, 252]) {
        arch(ctx, "#634c61", center, 138, 8, 176);
        arch(ctx, "#8f6570", center, 142, 6, 173);
        arch(ctx, "#e3a06b", center, 145, 4, 172);
        box(ctx, "#f7ba76", center - 3, 150, 2, 20);
        box(ctx, "#815464", center - 1, 145, 1, 28);
        box(ctx, "#815464", center - 4, 158, 8, 1);
        box(ctx, "#c1b6ba", center - 8, 174, 16, 2);
      }

      box(ctx, "#865e70", 140, 123, 22, 2);
      box(ctx, "#85586d", 138, 125, 26, 12);
      box(ctx, "#85586d", 141, 137, 20, 4);
      box(ctx, "#f1b878", 143, 125, 16, 11);
      box(ctx, "#f8cc8c", 141, 127, 20, 7);
      box(ctx, "#956470", 150, 125, 2, 12);
      box(ctx, "#956470", 142, 130, 18, 1);
      arch(ctx, "#cc9c8b", 151, 148, 23, 203);
      arch(ctx, "#80596a", 151, 151, 20, 203);
      arch(ctx, "#4e3d50", 151, 155, 16, 205);
      arch(ctx, "#ce854e", 151, 158, 13, 204);
      arch(ctx, "#edac64", 151, 161, 10, 204);
      box(ctx, "#f8cf88", 148, 173, 11, 31);
      box(ctx, "#ffe4a3", 150, 179, 6, 25);
      box(ctx, "#7b514f", 134, 174, 5, 29);
      box(ctx, "#e0b274", 136, 186, 2, 2);
      box(ctx, "#604858", 127, 203, 48, 4);
      box(ctx, "#b09ea7", 129, 203, 45, 1);
      box(ctx, "#c7b5b7", 124, 206, 54, 1);
      for (const x of [119, 179]) {
        box(ctx, "#795266", x, 169, 5, 13);
        box(ctx, "#ecac6c", x + 1, 172, 3, 5);
        box(ctx, "#ffca7c", x + 2, 172, 1, 4);
      }
      for (let x = 15; x < 271; x += 7) {
        if (x > 118 && x < 185) continue;
        const depth = Math.floor(noise(x, 109) * 4) + 1;
        box(ctx, "#9ba8b5", x, 207 - depth, 9, depth);
      }
    });
  }

  function sky(level) {
    const palette = palettes[level];
    return tile(`sky-${level}`, WIDTH, HEIGHT, (ctx) => {
      const bands = [0, 29, 65, 103, 137, 166, HEIGHT];
      for (let index = 0; index < palette.sky.length; index++) {
        const color = palette.sky[index];
        const y = bands[index];
        box(ctx, color, 0, y, WIDTH, bands[index + 1] - y);
        if (index === 0) continue;
        for (let x = 0; x < WIDTH; x += 2) {
          const height = Math.floor(noise(x, y) * 5);
          box(ctx, color, x, y - height, 2, height);
        }
      }

      const stars = level === 2 ? 31 : 63;
      for (let index = 0; index < stars; index++) {
        const x = Math.floor(noise(index, 90 + level) * WIDTH);
        const y = Math.floor(noise(index, 25 + level) * 118);
        box(ctx, index % 8 ? "#807d9a" : "#b6a5a9", x, y, index % 8 ? 1 : 2, 1);
        if (index % 12 === 2) box(ctx, "#a29cb0", x, y - 1, 1, 3);
      }

      const moonX = level === 2 ? 383 : 351;
      const moonY = 51 - level * 4;
      pixels(ctx, level === 2 ? "#baa2ae" : "#ded0bc", [moonX, moonY + 1, moonX + 6, moonY, moonX + 4, moonY + 6,
        moonX + 6, moonY + 14, moonX + 12, moonY + 18, moonX + 19, moonY + 17, moonX + 14, moonY + 22,
        moonX + 7, moonY + 22, moonX + 1, moonY + 17, moonX - 2, moonY + 10]);
      if (level < 2) box(ctx, "#cebfba", moonX + 3, moonY + 16, 3, 2);
    });
  }

  function clouds(level) {
    return tile(`clouds-${level}`, 653, 144, (ctx) => {
      const color = ["#373652", "#3c4761", "#695674"][level];
      const highlight = ["#41405a", "#46526a", "#84667e"][level];
      const rows = [[26, 96, 129], [158, 111, 101], [269, 88, 159], [479, 107, 129], [512, 132, 125]];
      for (const [x, y, width] of rows) {
        pixels(ctx, color, [x, y + 6, x + width * 0.17, y + 2, x + width * 0.34, y + 2, x + width * 0.46, y - 4,
          x + width * 0.72, y - 3, x + width * 0.81, y + 2, x + width, y + 3, x + width * 0.84, y + 7,
          x + width * 0.6, y + 8, x + width * 0.39, y + 11, x + width * 0.14, y + 10]);
        box(ctx, highlight, x + width * 0.2, y + 5, Math.floor(width * 0.39), 1);
        box(ctx, highlight, x + width * 0.59, y + 7, Math.floor(width * 0.32), 1);
      }
    });
  }

  function skyline(level) {
    const palette = palettes[level];
    return tile(`skyline-${level}`, 768, GROUND, (ctx) => {
      pixels(ctx, palette.ridge, [0, 143, 57, 134, 101, 136, 158, 117, 216, 129, 263, 122, 308, 129,
        380, 110, 462, 130, 526, 128, 593, 143, 658, 126, 710, 134, 768, 143, 768, GROUND, 0, GROUND]);
      for (let x = 7; x < 763; x += 9) {
        if (noise(x, 12) < 0.26) continue;
        const y = 152 + Math.floor(noise(x, level) * 22);
        const height = 6 + Math.floor(noise(x, 42) * 13);
        pixels(ctx, palette.shadow, [x, y, x + 5, y - height, x + 11, y, x + 8, y + 1, x + 8, y + 9, x + 3, y + 9, x + 3, y + 1]);
      }

      for (let x = 0; x < 768; x += 31) {
        const y = 164 + Math.floor(noise(x, 13) * 19);
        const width = 17 + Math.floor(noise(x, 27) * 15);
        const rise = 8 + Math.floor(noise(x, 22) * 11);
        pixels(ctx, palette.far, [x, y, x + Math.floor(width / 2), y - rise, x + width, y, x + width - 2, y, x + width - 2, GROUND, x + 2, GROUND, x + 2, y]);
        if (noise(x, 44) > 0.62) box(ctx, "#ad846f", x + 8, y + 5, 2, 2);
        if (noise(x, 65) > 0.78) box(ctx, "#ba9b80", x + 16, y + 4, 2, 2);
      }
    });
  }

  function lamppost() {
    return tile("lamppost", 54, 60, (ctx) => {
      ctx.globalAlpha = 0.22;
      pixels(ctx, "#d08b55", [25, 0, 38, 4, 47, 15, 44, 27, 35, 38, 18, 38, 7, 27, 6, 14, 14, 4]);
      ctx.globalAlpha = 0.30;
      pixels(ctx, "#e29c5d", [26, 4, 37, 8, 41, 16, 36, 27, 27, 31, 18, 27, 12, 17, 15, 9]);
      ctx.globalAlpha = 1;
      box(ctx, "#343448", 24, 21, 4, 37);
      box(ctx, "#787082", 25, 24, 1, 32);
      box(ctx, "#38374b", 21, 55, 10, 4);
      box(ctx, "#828b9c", 21, 58, 12, 2);
      pixels(ctx, "#404052", [18, 10, 26, 4, 33, 10, 32, 19, 29, 24, 22, 24, 19, 20]);
      pixels(ctx, "#fac67d", [20, 10, 31, 10, 30, 18, 28, 21, 23, 21, 21, 18]);
      box(ctx, "#ffdf9a", 23, 11, 5, 6);
      box(ctx, "#a06c55", 25, 10, 1, 11);
      box(ctx, "#676176", 22, 8, 8, 1);
    });
  }

  function fence(ctx, cameraX, first, last, y, interval, paint) {
    const x0 = Math.max(first, first + Math.floor((cameraX - first) / interval) * interval);
    const left = Math.max(0, first - cameraX);
    const right = Math.min(WIDTH, last - cameraX);
    if (right <= left) return;
    box(ctx, paint[0], left, y + 5, right - left, 3);
    box(ctx, paint[1], left, y + 5, right - left, 1);
    box(ctx, paint[0], left, y + 14, right - left, 2);
    for (let x = x0; x < Math.min(cameraX + WIDTH, last); x += interval) {
      const screen = x - cameraX;
      box(ctx, paint[0], screen, y + 2, 4, 19);
      box(ctx, paint[1], screen + 1, y + 1, 1, 18);
      box(ctx, paint[1], screen, y, 4, 2);
    }
  }

  function ground(level) {
    const palette = palettes[level];
    return tile(`ground-${level}`, 768, HEIGHT - GROUND, (ctx) => {
      box(ctx, palette.ice, 0, 0, 768, HEIGHT - GROUND);
      box(ctx, palette.snow, 0, 0, 768, 6);
      box(ctx, palette.light, 0, 0, 768, 2);
      box(ctx, "#6e7489", 0, 9, 768, 2);
      box(ctx, level === 2 ? "#aa9ea8" : "#8a9eac", 0, 11, 768, 43);
      box(ctx, "#79859a", 0, 48, 768, 15);
      for (let row = 10; row < 63; row += 6) {
        const offset = (row % 12 ? 0 : -8);
        for (let x = offset; x < 768; x += 16) {
          const choice = noise(x, row + level * 17);
          const color = choice > 0.58 && row < 41 ? palette.snow : choice > 0.23 ? palette.ice : palette.shadow;
          box(ctx, color, x + 2, row + 1, 14, 4);
          if (choice > 0.64) box(ctx, palette.light, x + 3, row + 1, 6, 1);
          if (choice < 0.38) box(ctx, "#828797", x + 3, row + 4, 9, 1);
        }
      }
      for (let x = 0; x < 768; x += 6) {
        if (noise(x, level + 30) > 0.29) {
          const snow = Math.floor(noise(x, 20) * 5);
          box(ctx, palette.light, x, 3, 4, snow);
        }
        if (noise(x, level + 70) > 0.73) {
          const drift = Math.floor(noise(x, 56) * 15);
          box(ctx, palette.snow, x, 51 + drift % 8, 10 + drift, 3 + drift % 4);
          box(ctx, palette.light, x + 3, 51 + drift % 8, 5 + drift, 1);
        }
      }

      for (let x = -17; x < 763; x += 33) {
        const row = 28 + Math.floor(noise(x, 101) * 23);
        const width = 8 + Math.floor(noise(x, 91) * 31);
        pixels(ctx, palette.snow, [x, row + 2, x + 7, row, x + width - 5, row - 1, x + width, row + 2, x + width - 6, row + 4, x + 4, row + 4]);
        box(ctx, palette.light, x + 5, row + 1, Math.max(2, width - 15), 1);
      }
    });
  }

  function water() {
    return tile("water", 384, 120, (ctx) => {
      const bands = ["#4c687f", "#486a82", "#41647f", "#3a5e79", "#355875", "#3f6380"];
      for (let index = 0; index < bands.length; index++) {
        box(ctx, bands[index], 0, index * 20, 384, 20);
      }
      const streaks = ["#648897", "#547c90", "#466f86", "#7796a2", "#a3afb0"];
      for (let index = 0; index < 218; index++) {
        const x = Math.floor(noise(index, 67) * 384);
        const y = Math.floor(noise(index, 22) * 120);
        const width = 2 + Math.floor(noise(index, 19) * (y / 5 + 6));
        box(ctx, streaks[index % streaks.length], x, y, width, index % 8 === 4 ? 2 : 1);
        if (x + width >= 384) box(ctx, streaks[index % streaks.length], x - 384, y, width, 1);
      }
    });
  }

  function bridge() {
    return tile("bridge", 160, 63, (ctx) => {
      box(ctx, "#66586c", 0, 0, 160, 63);
      box(ctx, "#8c7480", 0, 7, 160, 56);
      for (let y = 8; y < 63; y += 5) {
        for (let x = (y % 2 ? -4 : 0); x < 160; x += 8) {
          const color = noise(x, y) > 0.6 ? "#a28489" : "#786477";
          box(ctx, color, x, y, 7, 4);
        }
      }
      pixels(ctx, "#b89898", [19, 63, 23, 46, 34, 30, 46, 22, 63, 17, 95, 17, 112, 22, 126, 30, 138, 46, 141, 63]);
      pixels(ctx, "#676078", [24, 63, 28, 46, 38, 32, 50, 25, 65, 21, 93, 21, 108, 25, 122, 32, 132, 46, 136, 63]);
      ctx.globalCompositeOperation = "destination-out";
      pixels(ctx, "#000", [29, 63, 34, 46, 43, 35, 54, 29, 68, 25, 91, 25, 106, 29, 117, 35, 127, 46, 131, 63]);
      ctx.globalCompositeOperation = "source-over";
      box(ctx, "#c2ccd1", 0, 0, 160, 2);
      box(ctx, "#9ba9b7", 0, 2, 160, 3);
      box(ctx, "#6d7188", 0, 5, 160, 3);
    });
  }

  function waterFeatures(ctx, camera, bridgeStart, bridgeEnd, time) {
    const span = bridgeEnd - bridgeStart;
    for (let index = 0; index < 5; index++) {
      const x = bridgeStart + Math.floor(span * (index + 0.43) / 5) - camera;
      if (x + 125 < 0 || x - 50 > WIDTH) continue;

      const width = 79 + Math.floor(noise(index, 75) * 40);
      pixels(ctx, "#536b7d", [x - 43, 175, x - 38, 172, x - 18, 170, x + width - 18, 170, x + width, 174,
        x + width - 7, 178, x - 31, 177]);
      box(ctx, "#758997", x - 36, 173, 25, 1);
      box(ctx, "#587688", x - 14, 179, width - 3, 1);
      for (let tree = 0; tree < 3; tree++) {
        const tx = x + 24 + tree * 16;
        const tip = 130 + Math.floor(noise(tx + camera, index) * 20);
        pixels(ctx, "#465e72", [tx, tip, tx + 9, 170, tx - 10, 170]);
        pixels(ctx, "#586f7d", [tx, tip, tx + 1, tip + 4, tx - 8, 166, tx - 8, 160]);
        box(ctx, "#46596c", tx - 1, 167, 3, 4);
      }

      if (index % 2 !== 0) {
        box(ctx, "#646378", x - 21, 157, 36, 14);
        box(ctx, "#786e7b", x - 19, 157, 26, 13);
        pixels(ctx, "#5b5369", [x - 24, 158, x - 5, 147, x + 18, 158]);
        pixels(ctx, "#8c94a3", [x - 24, 157, x - 5, 145, x + 17, 157, x + 10, 156, x - 5, 148, x - 19, 157]);
        box(ctx, "#c29976", x - 12, 161, 4, 4);
        box(ctx, "#778796", x - 24, 170, 45, 1);
      } else {
        const bob = Math.floor(Math.sin(time * 1.5 + index) + 1);
        pixels(ctx, "#776574", [x + 6, 185 + bob, x + 32, 185 + bob, x + 27, 189 + bob, x + 11, 189 + bob]);
        box(ctx, "#af8a78", x + 9, 185 + bob, 20, 1);
        box(ctx, "#668d9a", x + 8, 190 + bob, 24, 1);
      }
    }
  }

  function road(ctx, level, camera, bridgeStart, bridgeEnd) {
    repeat(ctx, ground(level), camera, GROUND);
    if (level !== 1) return;
    const left = Math.max(0, bridgeStart - camera);
    const right = Math.min(WIDTH, bridgeEnd - camera);
    if (right <= left) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, GROUND, right - left, HEIGHT - GROUND);
    ctx.clip();
    repeat(ctx, water(), camera * 0.67, 151);
    repeat(ctx, bridge(), camera - bridgeStart, GROUND);
    ctx.restore();
  }

  function drawTrees(ctx, camera, level, bridgeStart, bridgeEnd, finish) {
    const scroll = Math.round(camera * 0.82);
    const from = Math.floor((scroll - 80) / 83);
    const to = Math.ceil((scroll + WIDTH) / 83);
    for (let column = from; column <= to; column++) {
      const x = column * 83 + Math.floor(noise(column, level + 113) * 47) - scroll;
      const worldX = x + camera;
      if (level === 1 && worldX > bridgeStart + 59 && worldX < bridgeEnd - 60) continue;
      if (level === 2 && worldX > finish - 203) continue;
      const image = spruce(Math.floor(noise(column, 13) * 3), false);
      ctx.drawImage(image, x, 191 - image.height);
    }
  }

  function buildings(ctx, camera, level, bridgeStart, bridgeEnd, finish, time) {
    const spacing = level === 2 ? 123 : 166;
    const scroll = Math.round(camera * 0.92);
    const from = Math.floor((scroll - 153) / spacing);
    const to = Math.ceil((scroll + WIDTH) / spacing);
    const kind = level === 2 ? "market" : level === 1 ? "river" : "lane";
    for (let column = from; column <= to; column++) {
      const x = column * spacing - scroll;
      const worldX = x + camera;
      if (level === 1 && worldX + 142 > bridgeStart && worldX < bridgeEnd) continue;
      if (level === 2 && worldX + 148 > finish - 178) continue;
      if (level === 0 && noise(column, 55) > 0.82) continue;
      const style = ((column * 3 + level) % facades.length + facades.length) % facades.length;
      const inset = Math.floor(noise(column, 99) * (level === 2 ? 5 : 17));
      const y = level === 2 ? 30 + inset : 38 + inset % 7;
      ctx.drawImage(house(style, kind), x + inset, y);
      if (column % 3 === 0) {
        const chimney = y + houseTop(style, kind) - 53;
        const drift = (time * 2.4) % 6;
        for (let puff = 0; puff < 4; puff++) {
          const offset = drift + puff * 6;
          const opacity = 0.34 - offset * 0.013;
          const smokeX = x + inset + 98 + offset * 0.51;
          ctx.globalAlpha = opacity;
          box(ctx, "#bab1c2", smokeX, chimney - offset, 4 + puff * 2, 1);
          box(ctx, "#aaa3b6", smokeX - 1, chimney - offset - 1, 3 + puff * 2, 1);
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  function ornaments(ctx, camera, level, bridgeStart, bridgeEnd, finish) {
    const spacing = level === 2 ? 143 : 180;
    const from = Math.floor((camera - 70) / spacing);
    const to = Math.ceil((camera + WIDTH) / spacing);
    for (let column = from; column <= to; column++) {
      const x = column * spacing + Math.floor(noise(column, 51) * 59);
      if (level === 2 && x > finish - 83) continue;
      const screen = x - camera;
      const onBridge = level === 1 && x > bridgeStart && x < bridgeEnd;
      if (!onBridge && noise(column, 92) > 0.57) {
        const image = spruce(level === 2 ? 2 : column % 2 !== 0 ? 1 : 0);
        ctx.drawImage(image, screen, GROUND - image.height);
      } else {
        ctx.drawImage(lamppost(), screen, GROUND - 60);
      }
    }

    if (level === 0) {
      const spacing = 244;
      for (let x = Math.floor(camera / spacing) * spacing; x < camera + WIDTH; x += spacing) {
        fence(ctx, camera, x + 38, x + 119, GROUND - 21, 10, ["#534e63", "#a3a8b5"]);
      }
    }

    if (level === 2) {
      ctx.drawImage(spruce(2), finish - camera - 182, GROUND - 96);
      ctx.drawImage(church(), finish - camera - 151, GROUND - 207);
    }
  }

  function snowBanks(ctx, camera, level, bridgeStart, bridgeEnd, finish) {
    const palette = palettes[level];
    const stride = 41;
    const from = Math.floor((camera - stride) / stride);
    const to = Math.ceil((camera + WIDTH) / stride);
    for (let column = from; column <= to; column++) {
      const position = column * stride + Math.floor(noise(column, 79) * 12);
      if (level === 1 && position > bridgeStart - stride && position < bridgeEnd) continue;
      if (level === 2 && position > finish - 56 && position < finish + 25) continue;
      if (noise(column, 71) < 0.27) continue;
      const x = position - camera;
      const breadth = 15 + Math.floor(noise(column, 16) * 22);
      pixels(ctx, palette.ice, [x, GROUND, x + 5, GROUND - 4, x + 10, GROUND - 6,
        x + breadth - 8, GROUND - 5, x + breadth, GROUND, x + breadth, GROUND + 1, x, GROUND + 1]);
      pixels(ctx, palette.snow, [x + 5, GROUND - 2, x + 10, GROUND - 6,
        x + breadth - 8, GROUND - 5, x + breadth - 4, GROUND - 3, x + 11, GROUND - 3]);
      box(ctx, palette.light, x + 11, GROUND - 6, Math.max(2, breadth - 19), 1);
    }
  }

  function snowfall(ctx, time, level) {
    const normal = ["#9da4ba", "#9aaebd", "#b8aab9"][level];
    const bright = ["#cdd0d7", "#d0d6df", "#e0d1d5"][level];
    for (let flake = 0; flake < 48; flake++) {
      const speed = 5 + noise(flake, 63) * 19;
      const drift = Math.sin(flake * 4 + time * 0.75) * 5;
      const x = (noise(flake, 64) * WIDTH + drift + time * speed * 0.15 + WIDTH) % WIDTH;
      const y = (noise(flake, 65) * HEIGHT + time * speed) % HEIGHT;
      box(ctx, flake % 5 === 0 ? bright : normal, x, y, flake % 7 === 0 ? 2 : 1, 1);
    }
  }

  function draw(ctx, view) {
    const level = view.level || 0;
    const camera = Math.round(view.cameraX || 0);
    const finish = Math.round(view.finishX || 4200);
    const time = view.time || 0;
    const bridgeStart = Math.round(finish * 0.17);
    const bridgeEnd = Math.round(finish * 0.79);

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sky(level), 0, 0);
    repeat(ctx, clouds(level), camera * 0.09);
    repeat(ctx, skyline(level), camera * 0.38);
    drawTrees(ctx, camera, level, bridgeStart, bridgeEnd, finish);

    if (level === 1) {
      const left = Math.max(0, bridgeStart - camera);
      const right = Math.min(WIDTH, bridgeEnd - camera);
      if (right > left) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, 170, right - left, GROUND - 170);
        ctx.clip();
        repeat(ctx, water(), camera * 0.67 + Math.floor(time * 3), 151);
        ctx.restore();
        waterFeatures(ctx, camera, bridgeStart, bridgeEnd, time);
        fence(ctx, camera, bridgeStart, bridgeEnd, GROUND - 20, 16, ["#544c62", "#9c9baf"]);
      }
    }

    buildings(ctx, camera, level, bridgeStart, bridgeEnd, finish, time);
    ornaments(ctx, camera, level, bridgeStart, bridgeEnd, finish);
    road(ctx, level, camera, bridgeStart, bridgeEnd);
    snowBanks(ctx, camera, level, bridgeStart, bridgeEnd, finish);

    if (level === 2 && finish - camera < WIDTH + 40) {
      const x = finish - camera;
      pixels(ctx, "#b4a1a1", [x - 11, GROUND, x + 11, GROUND, x + 27, GROUND + 22, x - 29, GROUND + 22]);
      pixels(ctx, "#c8ada2", [x - 7, GROUND, x + 8, GROUND, x + 20, GROUND + 16, x - 19, GROUND + 16]);
      box(ctx, "#d6b7a3", x - 10, GROUND + 5, 20, 1);
    }
    snowfall(ctx, time, level);
  }

  function stainedGlass(ctx, x, top, half, bottom) {
    arch(ctx, "#6a4962", x, top - 4, half + 6, bottom + 6);
    arch(ctx, "#a27679", x, top - 2, half + 3, bottom + 3);
    arch(ctx, "#473c56", x, top, half, bottom);
    arch(ctx, "#5a577c", x, top + 4, half - 3, bottom - 2);

    const pane = ["#9a697e", "#c6836e", "#668a91", "#77648f", "#b9927a"];
    const length = Math.max(6, Math.floor(half / 2));
    for (let y = top + half; y < bottom - 4; y += 6) {
      for (let col = -half + 5; col < half - 4; col += 6) {
        const color = pane[Math.floor(noise(col, y) * pane.length)];
        pixels(ctx, color, [x + col, y, x + col + 4, y - 2, x + col + 5, y + 3, x + col + 1, y + 5]);
      }
    }
    pixels(ctx, "#daae76", [x, top + 8, x + length, top + half + 6, x, top + half + 13, x - length, top + half + 6]);
    pixels(ctx, "#e4c389", [x, top + 10, x + 3, top + half + 6, x, top + half + 11, x - 3, top + half + 6]);
    box(ctx, "#c8a287", x - 1, top + half + 22, 3, bottom - top - half - 26);
    box(ctx, "#c8a287", x - length, top + half + 28, length * 2 + 1, 2);
    box(ctx, "#564459", x - half - 5, bottom, half * 2 + 10, 4);
    box(ctx, "#a77778", x - half - 6, bottom, half * 2 + 12, 1);
  }

  function pew(ctx, x, y, width, left) {
    const far = left ? x + width : x;
    const near = left ? x : x + width;
    pixels(ctx, "#573943", [x, y + 9, x + width, y + 9, x + width + 5, y + 18, x - 4, y + 18]);
    box(ctx, "#69464b", x, y + 4, width, 10);
    box(ctx, "#a37260", x, y + 4, width, 2);
    box(ctx, "#85544e", x + 1, y + 9, width - 2, 1);
    box(ctx, "#aa7865", far - 3, y + 2, 6, 14);
    box(ctx, "#7b514f", far - 3, y + 7, 6, 9);
    box(ctx, "#61434a", near - 4, y + 1, 7, 19);
    box(ctx, "#936358", near - 3, y + 1, 5, 2);
  }

  function interior() {
    return tile("church-interior", WIDTH, HEIGHT, (ctx) => {
      box(ctx, "#352c42", 0, 0, WIDTH, HEIGHT);
      arch(ctx, "#4b364d", 240, -113, 232, GROUND);
      arch(ctx, "#61445a", 240, -95, 216, GROUND);
      arch(ctx, "#513b53", 240, -79, 205, GROUND);
      arch(ctx, "#725061", 240, -29, 173, 195);
      arch(ctx, "#8d6170", 240, -16, 149, 189);
      arch(ctx, "#795363", 240, -12, 140, 188);
      arch(ctx, "#a27278", 240, 1, 111, 181);
      arch(ctx, "#8f6070", 240, 6, 104, 181);
      box(ctx, "#654758", 0, 153, WIDTH, 45);
      box(ctx, "#8a6069", 0, 151, WIDTH, 3);
      box(ctx, "#a27377", 0, 150, WIDTH, 1);
      box(ctx, "#57405a", 0, 192, WIDTH, 15);

      for (let y = 33; y < 201; y += 7) {
        for (let col = 9; col < 478; col += 11) {
          if (noise(col, y + 34) > 0.63) {
            const color = col < 93 || col > 390 ? "#67495e" : "#805968";
            box(ctx, color, col + y % 2 * 4, y, 7, 1);
          }
        }
      }

      stainedGlass(ctx, 93, 46, 26, 142);
      stainedGlass(ctx, 387, 46, 26, 142);
      arch(ctx, "#a67677", 240, 13, 49, 157);
      arch(ctx, "#bd8a7f", 240, 18, 45, 154);
      arch(ctx, "#714e63", 240, 23, 40, 154);
      stainedGlass(ctx, 240, 27, 28, 132);

      for (const x of [6, 42, 158, 322, 438, 474]) {
        box(ctx, "#4b364d", x - 5, 28, 12, 157);
        box(ctx, "#80596a", x - 4, 29, 6, 154);
        box(ctx, "#a17176", x - 3, 29, 2, 154);
        box(ctx, "#64465c", x - 6, 181, 15, 6);
        box(ctx, "#b47f7d", x - 6, 182, 12, 1);
        box(ctx, "#422e46", x - 8, 187, 19, 10);
        box(ctx, "#785365", x - 7, 187, 16, 2);
      }

      box(ctx, "#624352", 207, 135, 66, 27);
      box(ctx, "#b38472", 207, 135, 66, 2);
      box(ctx, "#734b53", 216, 139, 48, 21);
      box(ctx, "#553c4b", 179, 177, 122, 8);
      box(ctx, "#ba8c80", 184, 176, 112, 2);
      box(ctx, "#936b6e", 189, 171, 102, 6);
      box(ctx, "#b3887d", 191, 170, 98, 1);
      box(ctx, "#815d65", 193, 165, 94, 5);
      box(ctx, "#c59882", 196, 164, 88, 1);
      box(ctx, "#8b5a5a", 211, 145, 58, 18);
      box(ctx, "#ead0aa", 207, 143, 66, 5);
      box(ctx, "#c8a486", 209, 147, 62, 3);
      box(ctx, "#c19176", 219, 152, 42, 7);
      box(ctx, "#e2b275", 239, 151, 2, 9);
      box(ctx, "#e2b275", 236, 154, 8, 2);

      ctx.globalAlpha = 0.21;
      pixels(ctx, "#c48059", [233, 113, 249, 112, 285, 155, 284, 172, 257, 192, 220, 193, 192, 172, 194, 154]);
      ctx.globalAlpha = 1;
      box(ctx, "#cfac8b", 286, 151, 12, 3);
      box(ctx, "#ac8a77", 291, 143, 3, 11);
      box(ctx, "#eaceac", 289, 124, 6, 21);
      box(ctx, "#799ab1", 289, 133, 6, 2);
      box(ctx, "#7e9db2", 293, 134, 2, 8);
      box(ctx, "#e8c38b", 291, 125, 1, 2);
      for (const x of [218, 227, 253, 262]) {
        box(ctx, "#6d4f5c", x - 2, 142, 5, 2);
        box(ctx, "#d5b293", x, 135, 2, 7);
      }

      box(ctx, "#795667", 0, 198, WIDTH, HEIGHT - 198);
      pixels(ctx, "#9d7177", [189, 186, 291, 186, 374, HEIGHT, 110, HEIGHT]);
      for (let y = 201; y < HEIGHT; y += 6) {
        const rowWidth = Math.floor((y - 187) * 0.96);
        box(ctx, "#7e5d6a", 0, y, WIDTH, 1);
        box(ctx, "#ae7c7b", 189 - rowWidth, y + 1, 102 + rowWidth * 2, 1);
        const gap = 9 + Math.floor((y - 196) / 3);
        for (let x = (y % 4 ? -4 : 0); x < WIDTH; x += gap) {
          box(ctx, "#6d505f", x, y + 1, 1, 5);
        }
        if (y % 12 === 3) box(ctx, "#bc8d82", 202 - rowWidth, y + 2, 43 + rowWidth, 1);
      }

      for (let row = 0; row < 3; row++) {
        const offset = row * 11;
        pew(ctx, 49 - offset, 171 + row * 9, 107 + offset, true);
        pew(ctx, 324, 171 + row * 9, 107 + offset, false);
      }
      box(ctx, "#3d3045", 0, 0, WIDTH, 2);
      box(ctx, "#473447", 0, 2, 24, 189);
      box(ctx, "#473447", 456, 2, 24, 189);
      box(ctx, "#785568", 21, 2, 3, 185);
      box(ctx, "#785568", 456, 2, 3, 185);
    });
  }

  function candle(ctx, x, y, color, time) {
    const flutter = Math.round(Math.sin(time * 10 + x) * 0.7);
    ctx.globalAlpha = 0.37;
    pixels(ctx, "#cc835f", [x, y - 9, x + 7, y - 5, x + 9, y + 2, x + 4, y + 8, x - 4, y + 8, x - 9, y + 2, x - 6, y - 6]);
    ctx.globalAlpha = 1;
    box(ctx, "#dc9960", x - 1 + flutter, y, 3, 4);
    box(ctx, color, x + flutter, y + 1, 1, 2);
  }

  function drawChurchInterior(ctx, view = {}) {
    const time = view.time || 0;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(interior(), 0, 0);
    for (const x of [218, 227, 253, 262]) candle(ctx, x + 1, 131, "#ffdda0", time);
    candle(ctx, 292, 120, "#ffedb4", time);
    for (const x of [42, 158, 322, 438]) {
      box(ctx, "#cc9477", x - 3, 132, 7, 4);
      candle(ctx, x, 126, "#ffdc92", time);
    }
  }

  window.RoratyScenery = { draw, drawChurchInterior };
})();
