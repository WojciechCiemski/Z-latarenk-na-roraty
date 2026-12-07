(() => {
  "use strict";

  const width = 96;
  const height = 80;
  const outline = "#2c283c";
  const cache = new Map();

  const portraits = {
    blonde: {
      hair: ["#9a6547", "#d9a95f", "#f7d489", "#fff0bc"],
      skin: ["#b77664", "#e7a78a", "#f6c6a2", "#ffe4b9"],
      coat: ["#652e54", "#a44868", "#d46d87", "#e894a2"],
      scarf: ["#2f6d79", "#539e9e", "#8dced0"],
      iris: "#607c9f",
      face: [30, 21, 40, 16, 54, 18, 61, 25, 62, 33, 61, 41, 58, 46, 52, 52, 46, 53, 38, 51, 32, 46, 28, 38, 27, 29],
      eyes: [[33, 33, 8], [49, 33, 8]], brows: [1, 0],
      nose: [47, 39], mouth: [42, 45, 10, 0],
      hairBack: [23, 30, 24, 21, 29, 13, 37, 9, 49, 8, 58, 11, 64, 17, 66, 27, 65, 37, 66, 50, 63, 64, 57, 69, 53, 63, 32, 64, 25, 70, 19, 69, 23, 60, 22, 52, 24, 44],
      hairFront: [25, 22, 30, 14, 38, 10, 49, 9, 58, 12, 63, 18, 64, 26, 62, 31, 59, 26, 56, 22, 51, 19, 47, 17, 42, 20, 36, 24, 32, 29, 31, 38, 31, 48, 28, 58, 25, 61, 27, 50, 26, 39, 24, 31],
      fringeLight: [29, 20, 36, 14, 47, 11, 56, 13, 60, 17, 53, 15, 46, 14, 38, 18, 33, 23, 30, 29, 29, 40, 27, 48, 27, 32],
      locks: [[27, 47, 26, 57, 24, 65], [61, 31, 62, 42, 62, 53, 58, 62]],
    },
    fringe: {
      hair: ["#644950", "#9d7657", "#bd9670", "#e6bb86"],
      skin: ["#b1756b", "#e7a98f", "#f3c6a6", "#ffe1bb"],
      coat: ["#51416c", "#8067a0", "#b196c9", "#d5b6db"],
      scarf: ["#865852", "#b87f5b", "#e3ad71"], gloves: "#edb96e",
      iris: "#608b9d",
      face: [30, 24, 37, 18, 49, 17, 59, 21, 64, 28, 65, 36, 62, 45, 57, 50, 50, 54, 42, 53, 35, 50, 29, 44, 27, 35],
      eyes: [[33, 33, 8], [50, 34, 8]], brows: [0, 0],
      nose: [48, 40], mouth: [41, 46, 11, 1],
      hairBack: [23, 30, 23, 21, 29, 14, 35, 10, 47, 8, 59, 11, 65, 16, 69, 23, 69, 35, 65, 44, 69, 51, 68, 61, 64, 65, 65, 55, 60, 52, 33, 54, 29, 60, 31, 65, 28, 67, 24, 61, 24, 54, 27, 47, 24, 39],
      hairFront: [24, 20, 32, 12, 43, 9, 51, 9, 61, 12, 67, 18, 68, 26, 65, 36, 62, 36, 62, 31, 59, 34, 55, 33, 52, 28, 50, 32, 47, 33, 44, 31, 40, 32, 36, 30, 35, 26, 31, 32, 28, 39, 28, 46, 25, 49, 25, 39, 23, 32],
      fringeLight: [28, 19, 39, 13, 50, 11, 61, 15, 65, 21, 61, 23, 57, 17, 53, 16, 55, 24, 54, 27, 51, 24, 47, 16, 44, 17, 49, 28, 46, 29, 40, 19, 37, 20, 37, 27, 34, 25, 33, 21, 28, 25],
      locks: [[27, 42, 27, 48, 24, 56, 25, 62, 28, 65], [65, 39, 63, 46, 67, 54, 65, 62]],
    },
    curls: {
      hair: ["#222431", "#383544", "#535065", "#766476"],
      skin: ["#a66c5f", "#d99b7c", "#ecb597", "#fcd8ab"],
      coat: ["#553b4b", "#8c5c50", "#ba8061", "#d39a70"],
      scarf: ["#374e59", "#57876f", "#97b991"],
      iris: "#674e47",
      face: [28, 24, 35, 17, 49, 16, 59, 20, 65, 26, 65, 38, 62, 48, 57, 53, 49, 56, 42, 55, 34, 50, 29, 44, 26, 33],
      eyes: [[32, 33, 8], [49, 34, 9]], brows: [2, 1],
      nose: [46, 40], mouth: [40, 47, 13, 1],
      hairBack: [23, 26, 22, 21, 25, 15, 31, 10, 40, 7, 51, 8, 61, 11, 67, 17, 69, 26, 67, 34, 63, 38, 60, 30, 29, 34, 26, 39, 23, 35],
      hairFront: [23, 21, 26, 15, 32, 11, 40, 8, 51, 9, 61, 12, 66, 17, 68, 25, 66, 33, 63, 36, 62, 29, 59, 21, 52, 22, 48, 19, 43, 21, 38, 22, 31, 27, 28, 33, 25, 33, 24, 28],
      fringeLight: [27, 19, 34, 14, 42, 11, 54, 12, 58, 14, 49, 15, 43, 16, 36, 19, 29, 25, 27, 26],
      locks: [[48, 13, 41, 15, 34, 19, 30, 22], [57, 16, 53, 17, 47, 20]],
    },
    ginger: {
      hair: ["#936745", "#c39a59", "#e7bb72", "#f9d99a"],
      skin: ["#b77662", "#e4a382", "#f2c19a", "#ffe0b4"],
      coat: ["#293b5c", "#3c628a", "#6092b5", "#9abbcf"],
      scarf: ["#976147", "#c98551", "#edac6b"],
      iris: "#6d776a",
      face: [29, 24, 35, 19, 49, 17, 60, 21, 65, 27, 66, 37, 63, 45, 56, 52, 48, 54, 39, 53, 32, 48, 27, 41, 25, 31],
      eyes: [[32, 33, 8], [50, 34, 8]], brows: [1, 0],
      nose: [47, 40], mouth: [41, 46, 12, -1],
      hairBack: [23, 26, 23, 19, 27, 13, 33, 10, 42, 9, 51, 8, 61, 11, 67, 15, 70, 23, 67, 30, 67, 36, 62, 39, 59, 32, 29, 32, 26, 39, 22, 36],
      hairFront: [23, 23, 26, 15, 34, 11, 43, 10, 51, 9, 61, 12, 67, 16, 68, 25, 65, 31, 62, 30, 60, 26, 57, 28, 53, 26, 48, 27, 45, 26, 40, 27, 37, 25, 33, 27, 30, 33, 26, 35, 25, 29],
      fringeLight: [27, 20, 34, 14, 44, 12, 51, 11, 60, 14, 64, 18, 65, 22, 61, 19, 56, 18, 55, 22, 50, 20, 49, 17, 45, 16, 46, 22, 41, 22, 39, 18, 37, 18, 35, 22, 30, 23, 28, 27],
      locks: [[34, 16, 33, 20, 30, 22], [53, 15, 55, 18, 56, 23]],
    },
    maja: {
      hair: ["#392b39", "#634346", "#926953", "#b98767"],
      skin: ["#a96d61", "#d99a7c", "#ecc09a", "#ffdbab"],
      coat: ["#4c315e", "#78467e", "#a261aa", "#c897c8"],
      scarf: ["#36546d", "#60849a", "#9fc4ca"], gloves: "#9bc5d5",
      iris: "#68564e",
      face: [30, 23, 39, 17, 49, 16, 59, 20, 65, 27, 66, 36, 63, 45, 57, 50, 49, 53, 41, 52, 34, 49, 29, 43, 26, 34],
      eyes: [[32, 33, 8], [49, 34, 8]], brows: [0, 1],
      nose: [47, 40], mouth: [39, 46, 14, -1],
      hairBack: [22, 26, 23, 19, 28, 13, 36, 9, 46, 8, 56, 9, 64, 13, 69, 20, 71, 29, 68, 45, 70, 53, 68, 63, 63, 70, 58, 68, 56, 64, 34, 63, 29, 67, 22, 66, 21, 59, 23, 51, 21, 44, 23, 36],
      hairFront: [23, 20, 29, 14, 36, 10, 47, 9, 55, 10, 64, 14, 69, 21, 70, 31, 66, 39, 66, 33, 62, 25, 56, 21, 50, 18, 46, 15, 43, 17, 37, 20, 31, 26, 29, 33, 29, 42, 30, 51, 28, 58, 25, 56, 25, 48, 24, 41, 23, 35],
      fringeLight: [26, 23, 31, 16, 42, 12, 46, 12, 43, 15, 35, 20, 30, 26, 28, 34, 26, 41, 25, 35, 26, 29],
      locks: [[47, 13, 55, 16, 63, 22, 66, 32, 65, 43, 67, 54, 63, 64], [27, 42, 27, 50, 26, 57, 27, 62]],
    },
    jula: {
      hair: ["#1d202d", "#30303d", "#555266", "#7d7483"],
      skin: ["#a9736e", "#dfa68f", "#efbfa3", "#ffd9b1"],
      coat: ["#222534", "#323745", "#555a6b", "#7f7d88"],
      scarf: ["#5d435d", "#9c687d", "#cf9ba0"], quilted: true,
      iris: "#694d53",
      face: [30, 22, 39, 16, 50, 16, 59, 20, 65, 27, 66, 35, 64, 43, 60, 48, 53, 52, 45, 54, 37, 51, 32, 46, 27, 38, 26, 29],
      eyes: [[32, 33, 9], [50, 32, 9]], brows: [2, 2],
      nose: [48, 39], mouth: [41, 46, 12, 1],
      hairBack: [22, 27, 23, 18, 29, 12, 37, 8, 50, 8, 60, 10, 67, 15, 71, 22, 71, 32, 69, 41, 71, 54, 72, 63, 68, 72, 60, 75, 56, 70, 36, 66, 29, 71, 20, 69, 23, 65, 20, 58, 21, 47, 22, 39],
      hairFront: [23, 19, 29, 13, 39, 9, 50, 9, 59, 11, 66, 15, 70, 22, 70, 31, 67, 43, 68, 58, 65, 67, 62, 66, 63, 58, 61, 52, 62, 42, 64, 35, 63, 29, 58, 23, 51, 19, 47, 15, 44, 17, 38, 19, 33, 22, 30, 28, 29, 36, 30, 45, 31, 52, 29, 60, 26, 62, 26, 53, 23, 48, 22, 36],
      fringeLight: [26, 22, 31, 16, 41, 12, 46, 12, 42, 15, 35, 18, 30, 23, 27, 31, 27, 40, 26, 46, 24, 37, 24, 29],
      locks: [[50, 13, 58, 17, 64, 24, 66, 33, 65, 43, 66, 54, 65, 63], [27, 36, 27, 45, 28, 52, 28, 58]],
    },
    pawel: {
      hair: ["#5a4747", "#8a6e53", "#a99069", "#caab80"],
      skin: ["#ac7669", "#dea68c", "#f0c4a4", "#ffdfb4"],
      coat: ["#693444", "#a34650", "#d26766", "#eb9282"],
      scarf: ["#4c5369", "#777c8c", "#afb0b4"], glasses: true,
      iris: "#6a7992",
      face: [28, 23, 35, 17, 48, 15, 59, 18, 65, 24, 67, 33, 66, 42, 62, 49, 55, 54, 46, 55, 38, 53, 32, 49, 28, 44, 25, 34],
      eyes: [[32, 33, 9], [50, 33, 9]], brows: [1, 1],
      nose: [47, 40], mouth: [40, 47, 13, 0],
      hairBack: [23, 29, 24, 22, 29, 16, 36, 12, 44, 11, 53, 11, 61, 13, 67, 17, 70, 24, 68, 32, 65, 37, 61, 30, 30, 30, 26, 36, 23, 33],
      hairFront: [24, 24, 27, 19, 33, 15, 42, 12, 53, 12, 61, 14, 66, 18, 68, 24, 67, 29, 65, 31, 62, 25, 58, 23, 52, 23, 47, 22, 41, 23, 35, 24, 31, 26, 28, 30, 26, 33, 24, 31],
      fringeLight: [28, 21, 32, 18, 37, 16, 39, 16, 35, 19, 32, 20, 29, 23],
      locks: [[40, 16, 42, 16, 44, 15], [47, 15, 50, 15, 52, 16], [56, 16, 58, 17, 61, 18], [36, 21, 39, 21]],
    },
  };

  function polygon(ctx, color, points) {
    ctx.fillStyle = color;
    const vertexCount = points.length / 2;
    let top = height;
    let bottom = 0;
    for (let vertex = 0; vertex < vertexCount; vertex += 1) {
      const y = points[vertex * 2 + 1];
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }

    for (let row = top; row < bottom; row += 1) {
      const sampleY = row + 0.5;
      const edges = [];
      for (let current = 0, last = vertexCount - 1; current < vertexCount; last = current, current += 1) {
        const x1 = points[last * 2];
        const y1 = points[last * 2 + 1];
        const x2 = points[current * 2];
        const y2 = points[current * 2 + 1];
        if ((y1 > sampleY) === (y2 > sampleY)) continue;
        edges.push(x1 + (sampleY - y1) * (x2 - x1) / (y2 - y1));
      }

      edges.sort((a, b) => a - b);
      for (let edge = 0; edge + 1 < edges.length; edge += 2) {
        const left = Math.round(edges[edge]);
        const right = Math.round(edges[edge + 1]);
        ctx.fillRect(left, row, right - left, 1);
      }
    }
  }

  function rect(ctx, color, x, y, w, h = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function line(ctx, color, points) {
    for (let point = 0; point + 3 < points.length; point += 2) {
      const x = points[point];
      const y = points[point + 1];
      const dx = points[point + 2] - x;
      const dy = points[point + 3] - y;
      const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (let step = 0; step <= steps; step += 1) {
        rect(ctx, color, x + Math.round(dx * step / steps), y + Math.round(dy * step / steps), 1);
      }
    }
  }

  function drawCoat(ctx, portrait) {
    const [crease, cloth, fold, trim] = portrait.coat;
    const [knitShade, knit, knitLight] = portrait.scarf;
    polygon(ctx, outline, [16, 68, 20, 60, 27, 55, 37, 52, 48, 52, 63, 53, 73, 57, 78, 64, 77, 74, 70, 77, 21, 77, 17, 74]);
    polygon(ctx, crease, [17, 69, 21, 61, 28, 57, 38, 53, 56, 53, 63, 55, 73, 60, 76, 67, 74, 75, 20, 75]);
    polygon(ctx, cloth, [20, 66, 24, 61, 31, 57, 42, 55, 54, 54, 63, 56, 72, 60, 75, 65, 72, 74, 48, 76, 24, 74]);
    polygon(ctx, fold, [23, 64, 30, 60, 43, 58, 46, 61, 40, 65, 37, 72, 26, 73, 21, 70]);
    polygon(ctx, fold, [56, 57, 64, 58, 72, 62, 71, 66, 63, 65, 58, 62]);
    line(ctx, trim, [21, 67, 24, 63, 31, 59, 38, 57]);
    line(ctx, crease, [21, 70, 32, 71, 37, 70]);
    line(ctx, crease, [46, 62, 46, 66, 44, 75]);
    line(ctx, trim, [47, 64, 47, 69, 46, 75]);
    rect(ctx, "#ddaa78", 47, 67, 2, 2);
    rect(ctx, "#d0a079", 45, 73, 2, 1);
    if (portrait.quilted) {
      line(ctx, trim, [24, 65, 29, 68, 34, 65, 39, 67]);
      line(ctx, fold, [21, 72, 27, 74, 32, 71, 37, 73, 42, 72]);
      line(ctx, trim, [53, 64, 58, 66, 63, 63, 69, 65]);
    }

    polygon(ctx, portrait.skin[0], [38, 48, 54, 48, 56, 54, 50, 59, 42, 57, 38, 54]);
    polygon(ctx, outline, [34, 53, 39, 51, 46, 55, 52, 55, 57, 51, 62, 54, 64, 59, 59, 63, 51, 66, 44, 66, 36, 63, 32, 58]);
    polygon(ctx, knitShade, [34, 56, 39, 53, 45, 57, 52, 57, 57, 53, 62, 55, 62, 59, 57, 63, 45, 65, 37, 62]);
    polygon(ctx, knit, [35, 54, 40, 54, 47, 57, 53, 57, 57, 54, 61, 55, 61, 58, 56, 61, 47, 62, 39, 60, 34, 57]);
    line(ctx, knitLight, [36, 55, 39, 56, 44, 58, 52, 59, 58, 56, 60, 55]);
    line(ctx, knitLight, [37, 58, 42, 60, 47, 61]);
    rect(ctx, knitLight, 55, 60, 3);
    polygon(ctx, knitShade, [36, 60, 42, 62, 41, 69, 38, 74, 31, 74, 29, 72, 33, 68]);
    polygon(ctx, knit, [36, 61, 40, 63, 38, 69, 35, 73, 31, 72, 34, 68]);
    line(ctx, knitLight, [36, 63, 35, 67, 32, 71]);
    rect(ctx, knitLight, 32, 72, 1, 3);
    rect(ctx, knitLight, 35, 73, 1, 2);
  }

  function drawEye(ctx, portrait, [x, y, span], tilt, blink) {
    const [, base, , light] = portrait.skin;
    const browY = y - 4;
    const brow = portrait.hair[0];
    if (tilt === 2) {
      line(ctx, brow, [x, browY + 1, x + 3, browY - 1, x + span - 1, browY]);
      rect(ctx, brow, x + 2, browY, 4);
    } else {
      line(ctx, brow, [x, browY + tilt, x + 3, browY, x + span - 2, browY]);
    }

    if (blink) {
      line(ctx, "#674b56", [x, y, x + 3, y + 1, x + span - 1, y]);
      return;
    }
    rect(ctx, base, x + 1, y + 3, span - 2);
    rect(ctx, light, x + 1, y + 1, span - 2, 2);
    rect(ctx, "#efe1cf", x + 1, y + 1, span - 3);
    rect(ctx, "#674b56", x, y + 1, 1);
    rect(ctx, "#4e3b4a", x + 1, y, span - 2);
    rect(ctx, "#715065", x + span - 1, y + 1, 1);
    rect(ctx, portrait.iris, x + span - 5, y + 1, 3, 2);
    rect(ctx, "#333242", x + span - 4, y + 1, 1, 2);
    rect(ctx, "#fff2dd", x + span - 5, y + 1, 1);
  }

  function drawFace(ctx, portrait, blink) {
    const [shade, base, lit, cream] = portrait.skin;
    polygon(ctx, shade, portrait.face);
    polygon(ctx, base, [30, 28, 36, 22, 43, 20, 56, 22, 61, 27, 64, 33, 63, 40, 59, 47, 52, 51, 45, 52, 37, 49, 33, 45, 29, 37]);
    polygon(ctx, lit, [37, 23, 46, 20, 54, 22, 60, 26, 63, 33, 62, 40, 57, 46, 52, 50, 43, 50, 36, 45, 33, 39, 33, 30]);
    polygon(ctx, "#fdb98b54", [51, 36, 60, 35, 62, 38, 60, 43, 55, 46, 51, 44]);
    polygon(ctx, "#b9656838", [32, 38, 37, 37, 42, 39, 42, 42, 38, 44, 33, 42]);
    rect(ctx, cream, 46, 25, 9);
    rect(ctx, cream, 51, 26, 7);
    rect(ctx, cream, 54, 42, 4);
    rect(ctx, cream, 47, 49, 5);
    for (const [index, eye] of portrait.eyes.entries()) drawEye(ctx, portrait, eye, portrait.brows[index], blink);

    const [noseX, noseY] = portrait.nose;
    line(ctx, base, [noseX - 2, noseY - 4, noseX - 2, noseY - 1, noseX - 3, noseY]);
    line(ctx, shade, [noseX - 2, noseY + 1, noseX, noseY + 2, noseX + 2, noseY + 1]);
    rect(ctx, cream, noseX, noseY - 2, 2);
    rect(ctx, cream, noseX + 1, noseY - 1, 2);

    const [mouthX, mouthY, mouthWidth, smile] = portrait.mouth;
    const middle = Math.floor(mouthWidth / 2);
    line(ctx, "#a86465", [mouthX, mouthY - 1, mouthX + 3, mouthY, mouthX + middle, mouthY + 1, mouthX + mouthWidth - 3, mouthY, mouthX + mouthWidth - 1, mouthY - 1 + smile]);
    rect(ctx, "#cc8780", mouthX + middle - 2, mouthY + 2, 4);
    rect(ctx, lit, mouthX + middle - 1, mouthY + 3, 3);
  }

  function drawGlasses(ctx) {
    const frame = "#524651";
    line(ctx, frame, [27, 32, 30, 31, 40, 31, 43, 32, 43, 35, 41, 38, 31, 38, 29, 36, 28, 32]);
    line(ctx, frame, [49, 32, 51, 31, 61, 31, 63, 33, 62, 36, 60, 38, 51, 38, 49, 36, 49, 32]);
    line(ctx, frame, [43, 34, 46, 32, 49, 34]);
    line(ctx, frame, [63, 33, 67, 31]);
    rect(ctx, "#b7a59f", 32, 31, 4);
    rect(ctx, "#c8aba0", 52, 31, 5);
    line(ctx, "#fff1dc9a", [56, 32, 54, 34]);
    rect(ctx, "#f5d6bd", 48, 36, 1);
  }

  function drawArm(ctx, portrait) {
    const [crease, cloth, fold, trim] = portrait.coat;
    const mittens = portrait.gloves ?? portrait.scarf[2];
    polygon(ctx, outline, [53, 73, 55, 67, 61, 64, 64, 60, 68, 54, 73, 51, 79, 53, 80, 57, 75, 62, 72, 67, 65, 74, 62, 77, 56, 76]);
    polygon(ctx, crease, [54, 73, 57, 68, 64, 65, 68, 59, 73, 58, 76, 61, 73, 65, 66, 72, 62, 75, 56, 75]);
    polygon(ctx, cloth, [56, 70, 62, 66, 67, 61, 70, 58, 74, 59, 72, 64, 67, 69, 62, 73, 56, 73]);
    polygon(ctx, fold, [59, 69, 64, 65, 69, 61, 71, 58, 72, 60, 70, 65, 67, 68, 63, 70]);
    line(ctx, trim, [63, 68, 67, 65, 70, 61]);
    polygon(ctx, mittens, [70, 55, 73, 52, 77, 52, 79, 54, 78, 57, 75, 60, 71, 59]);
    rect(ctx, "#ffddb49e", 74, 53, 3);
    rect(ctx, "#b57f737a", 72, 58, 3);
  }

  function drawLantern(ctx) {
    polygon(ctx, "#fdb15a12", [66, 57, 74, 49, 85, 49, 94, 58, 94, 71, 89, 77, 68, 77, 63, 70, 63, 62]);
    polygon(ctx, "#ffb25424", [69, 59, 75, 54, 86, 54, 90, 60, 90, 72, 86, 76, 72, 76, 68, 70]);
    line(ctx, "#573b48", [78, 56, 78, 53, 80, 50, 83, 50, 85, 52, 85, 56]);
    line(ctx, "#d9a06d", [79, 55, 79, 53, 81, 51, 83, 51, 84, 53]);
    polygon(ctx, "#4c3344", [73, 59, 78, 55, 85, 55, 89, 59, 88, 73, 90, 75, 87, 77, 74, 77, 71, 74]);
    polygon(ctx, "#a36854", [74, 59, 78, 56, 85, 56, 88, 59, 86, 74, 74, 74]);
    polygon(ctx, "#fac67b", [75, 61, 78, 59, 84, 59, 86, 61, 85, 72, 75, 72]);
    rect(ctx, "#e29056", 75, 61, 1, 11);
    rect(ctx, "#eea65e", 84, 61, 1, 11);
    rect(ctx, "#ffda88", 78, 61, 5, 11);
    rect(ctx, "#fff0a8", 79, 65, 4, 6);
    rect(ctx, "#fff6c4", 80, 67, 2, 3);
    rect(ctx, "#e69c65", 75, 58, 12);
    rect(ctx, "#fff0b0", 79, 57, 5);
    rect(ctx, "#ad7057", 73, 74, 15, 2);
    rect(ctx, "#fbd397", 76, 74, 9);
  }

  function renderPortrait(ctx, portrait, blink) {
    const [hairShadow, hairBase, hairLit, hairEdge] = portrait.hair;
    polygon(ctx, outline, portrait.hairBack);
    ctx.save();
    ctx.translate(1, 1);
    polygon(ctx, hairShadow, portrait.hairBack);
    ctx.restore();
    drawCoat(ctx, portrait);
    drawFace(ctx, portrait, blink);
    polygon(ctx, hairBase, portrait.hairFront);
    polygon(ctx, hairLit, portrait.fringeLight);
    for (const lock of portrait.locks) line(ctx, hairLit, lock);
    const hairCrown = portrait.fringeLight.slice(0, 6);
    line(ctx, hairEdge, hairCrown);
    if (portrait.glasses) drawGlasses(ctx);
    drawArm(ctx, portrait);
    drawLantern(ctx);
  }

  function getPortrait(id, blink) {
    const key = `${id}:${blink}`;
    if (cache.has(key)) return cache.get(key);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    renderPortrait(canvas.getContext("2d"), portraits[id], blink);
    cache.set(key, canvas);
    return canvas;
  }

  function draw(ctx, { id, time = 0 }) {
    const character = Object.hasOwn(portraits, id) ? id : "blonde";
    const blink = Math.floor((time + character.length / 5) * 12) % 53 >= 51;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(getPortrait(character, blink), 0, 0);
    const flameX = Math.floor(time * 7) % 3 === 1 ? 81 : 80;
    rect(ctx, "#fffbe1", flameX, 65, 1, 3);
  }

  window.RoratyPortraits = { draw };
})();
