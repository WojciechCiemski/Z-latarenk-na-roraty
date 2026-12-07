(() => {
  "use strict";

  const outline = "#2b2538";
  const shade = "#875760";
  const edgeLight = "#ffe6b7";
  const pupil = "#323047";
  const silhouettes = {
    blonde: {
      face: [-9, 6, 5, 3, 12, 6, 14, 11, 17, 14, 18, 16, 16, 18, 15, 22, 12, 25, 7, 27, 0, 27, -6, 24, -10, 20, -12, 13],
      hair: [-15, 6, -12, 1, -6, -2, 4, -2, 11, 1, 15, 5, 15, 10, 12, 11, 10, 8, 8, 6, 4, 5, 0, 7, -4, 10, -5, 14, -5, 20, -7, 25, -10, 24, -11, 18, -14, 14, -16, 10],
      light: [-12, 5, -8, 1, -3, 0, 5, 0, 9, 2, 4, 2, -2, 4, -7, 7, -10, 12, -11, 19, -12, 16, -12, 11, -14, 10],
      stroke: [-6, 7, -7, 11, -7, 17, -8, 21],
      eye: [6, 12], far: [14, 11], chin: [9, 21], length: 0,
    },
    fringe: {
      face: [-10, 6, 2, 4, 11, 6, 15, 10, 15, 14, 18, 16, 17, 18, 15, 20, 15, 22, 11, 26, 5, 28, -2, 27, -8, 23, -12, 16],
      hair: [-15, 6, -12, 1, -6, -2, 3, -2, 10, 0, 15, 4, 17, 9, 16, 13, 13, 12, 12, 10, 10, 12, 7, 11, 6, 9, 4, 11, 1, 10, -1, 8, -4, 11, -6, 15, -7, 23, -11, 26, -13, 22, -12, 16, -15, 12],
      light: [-12, 4, -6, 1, 2, 0, 10, 2, 14, 6, 12, 7, 9, 4, 7, 4, 10, 8, 8, 9, 4, 6, 2, 4, 0, 4, 3, 8, 0, 8, -3, 4, -6, 5, -9, 9, -12, 10],
      stroke: [-9, 12, -10, 17, -11, 21, -11, 25],
      eye: [7, 13], far: [14, 13], chin: [8, 22],
    },
    curls: {
      face: [-11, 7, -3, 3, 7, 3, 12, 6, 15, 10, 15, 13, 18, 15, 18, 17, 15, 18, 15, 22, 12, 26, 7, 28, 0, 28, -6, 25, -10, 21, -12, 16],
      hair: [-16, 7, -15, 2, -10, -1, -3, -2, 5, -2, 12, 0, 16, 4, 16, 8, 13, 10, 12, 7, 9, 6, 6, 7, 3, 6, 0, 8, -4, 8, -8, 12, -10, 17, -13, 16, -15, 12],
      light: [-14, 5, -11, 2, -5, 0, 3, -1, 10, 1, 12, 3, 5, 3, 0, 4, -5, 6, -11, 10, -13, 12, -13, 8],
      stroke: [-11, 7, -6, 4, 0, 2, 4, 2],
      eye: [6, 13], far: [14, 12], chin: [8, 22], strongBrow: true,
    },
    ginger: {
      face: [-12, 8, -6, 4, 5, 3, 12, 7, 15, 10, 16, 14, 18, 15, 18, 18, 16, 19, 15, 23, 10, 27, 3, 28, -4, 26, -9, 22, -11, 17],
      hair: [-16, 7, -14, 2, -10, 0, -6, -2, 4, -2, 11, 0, 15, 3, 17, 7, 16, 11, 13, 10, 11, 11, 8, 9, 6, 10, 3, 8, -2, 9, -6, 11, -8, 16, -11, 18, -14, 15, -15, 11],
      light: [-13, 5, -10, 3, -6, 1, 4, 0, 10, 2, 15, 5, 14, 7, 11, 5, 9, 5, 10, 8, 7, 7, 5, 4, 3, 4, 3, 7, 0, 6, -2, 3, -4, 4, -4, 7, -7, 7, -8, 4, -12, 8, -13, 11],
      stroke: [-10, 7, -8, 5, -7, 4],
      eye: [6, 13], far: [14, 13], chin: [8, 22], smile: 1,
    },
    maja: {
      face: [-10, 7, 1, 3, 11, 5, 15, 10, 15, 13, 18, 16, 17, 18, 15, 19, 15, 22, 12, 25, 6, 27, 0, 26, -6, 24, -10, 19, -12, 13],
      hair: [-16, 7, -13, 2, -6, -1, 2, -2, 9, -1, 14, 3, 16, 7, 16, 11, 12, 10, 10, 7, 6, 5, 5, 3, 2, 5, -2, 7, -5, 11, -6, 15, -6, 22, -8, 25, -12, 24, -13, 18, -15, 14],
      light: [-13, 7, -10, 3, -5, 1, 2, 0, 4, 1, 1, 2, -3, 5, -7, 8, -9, 13, -9, 21, -11, 19, -11, 13, -13, 11],
      stroke: [6, 1, 9, 3, 12, 5, 13, 8],
      eye: [6, 13], far: [14, 12], chin: [8, 22], length: 2,
    },
    jula: {
      face: [-11, 7, -2, 4, 9, 4, 13, 7, 15, 12, 18, 15, 19, 17, 16, 18, 16, 21, 14, 24, 11, 26, 5, 28, -1, 27, -7, 24, -11, 19, -12, 12],
      hair: [-17, 7, -14, 2, -9, -1, -1, -2, 7, -2, 13, 1, 16, 5, 17, 10, 15, 12, 12, 9, 10, 7, 6, 5, 1, 6, -3, 9, -5, 13, -6, 17, -5, 22, -6, 27, -10, 28, -13, 25, -14, 22, -13, 17, -16, 13],
      light: [-14, 6, -10, 2, -4, 0, 4, -1, 8, 1, 3, 2, -2, 3, -7, 6, -10, 10, -11, 15, -12, 16, -12, 11, -14, 12],
      stroke: [9, 2, 12, 4, 14, 7, 14, 10],
      eye: [6, 13], far: [14, 12], chin: [9, 22], length: 4, strongBrow: true,
    },
    pawel: {
      face: [-11, 7, -4, 4, 7, 4, 13, 7, 16, 11, 15, 14, 18, 16, 17, 19, 15, 19, 15, 23, 11, 26, 5, 28, -2, 27, -8, 23, -11, 18, -12, 13],
      hair: [-16, 7, -14, 3, -10, 0, -4, -2, 4, -2, 10, -1, 15, 2, 17, 6, 16, 10, 14, 11, 12, 8, 9, 7, 4, 7, 3, 6, 0, 7, -4, 8, -7, 10, -9, 14, -12, 16, -14, 13],
      light: [-13, 5, -9, 2, -3, 0, 4, 0, 10, 1, 14, 4, 14, 6, 11, 5, 9, 3, 5, 3, 2, 2, -2, 3, -7, 4, -10, 6, -13, 9],
      stroke: [-7, 5, -4, 4, -2, 4],
      eye: [6, 13], far: [14, 13], chin: [8, 22], glasses: true,
    },
  };

  const uprightLocks = [-14, 9, -10, 7, -6, 10, -5, 16, -7, 23, -7, 31, -10, 39, -15, 42, -20, 41, -21, 36, -19, 30, -20, 23, -19, 17];
  const slideLocks = [-14, 8, -9, 7, -5, 11, -7, 17, -12, 22, -18, 26, -24, 24, -24, 19, -20, 15];

  function rect(ctx, color, x, y, width, height = 1) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function polygon(ctx, color, points) {
    ctx.fillStyle = color;
    for (let y = -2; y < 43; y += 1) {
      const row = y + 0.5;
      const edges = [];
      for (let to = 0, from = points.length - 2; to < points.length; from = to, to += 2) {
        const fromY = points[from + 1];
        const toY = points[to + 1];
        if ((fromY > row) === (toY > row)) continue;
        const position = (row - fromY) / (toY - fromY);
        edges.push(points[from] + (points[to] - points[from]) * position);
      }

      edges.sort((a, b) => a - b);
      for (let edge = 0; edge < edges.length; edge += 2) {
        const left = Math.round(edges[edge]);
        const right = Math.round(edges[edge + 1]);
        ctx.fillRect(left, y, right - left, 1);
      }
    }
  }

  function line(ctx, color, points) {
    for (let index = 0; index + 3 < points.length; index += 2) {
      const x = points[index];
      const y = points[index + 1];
      const dx = points[index + 2] - x;
      const dy = points[index + 3] - y;
      const steps = Math.max(1, Math.abs(dx), Math.abs(dy));
      for (let step = 0; step <= steps; step += 1) {
        rect(ctx, color, x + Math.round(dx * step / steps), y + Math.round(dy * step / steps), 1);
      }
    }
  }

  function drawLocks(ctx, outfit, shape, wind, slide) {
    if (shape.length === undefined) return;
    ctx.save();
    ctx.translate(-Math.min(3, wind), slide ? 0 : shape.length - 2);
    polygon(ctx, outline, slide ? slideLocks : uprightLocks);
    if (slide) {
      polygon(ctx, outfit.hairShade, [-14, 10, -8, 9, -7, 13, -9, 18, -14, 21, -18, 24, -22, 23, -22, 19, -18, 15]);
      line(ctx, outfit.hairLight, [-10, 11, -14, 13, -18, 17, -22, 19]);
    } else {
      polygon(ctx, outfit.hairShade, [-13, 11, -8, 9, -7, 13, -6, 17, -9, 25, -9, 31, -11, 38, -15, 40, -19, 39, -19, 36, -17, 30, -18, 23, -17, 17]);
      polygon(ctx, outfit.hair, [-14, 12, -10, 11, -10, 17, -13, 24, -12, 29, -13, 35, -16, 38, -18, 38, -16, 32, -17, 26, -17, 21]);
      line(ctx, outfit.hairLight, [-12, 13, -14, 17, -15, 23, -14, 28, -15, 32]);
      line(ctx, outfit.hairLight, [-16, 35, -17, 38]);
    }
    ctx.restore();
  }

  function drawFeatures(ctx, outfit, shape, blink, lantern) {
    const [eyeX, eyeY] = shape.eye;
    const [farX, farY] = shape.far;
    const [chinX, chinY] = shape.chin;
    const brow = outfit.brow ?? outfit.hairShade;
    line(ctx, brow, [eyeX - 3, eyeY - 2, eyeX - 1, eyeY - 3, eyeX + 2, eyeY - 3]);
    if (shape.strongBrow) rect(ctx, brow, eyeX - 1, eyeY - 2, 4);
    if (blink) {
      line(ctx, pupil, [eyeX - 2, eyeY + 1, eyeX, eyeY + 2, eyeX + 3, eyeY + 1]);
      rect(ctx, pupil, farX, farY + 1, 2);
    } else {
      rect(ctx, "#fff0d7", eyeX - 2, eyeY, 6, 3);
      rect(ctx, "#5e4457", eyeX - 2, eyeY - 1, 6);
      rect(ctx, outfit.iris, eyeX + 1, eyeY, 3, 3);
      rect(ctx, pupil, eyeX + 2, eyeY, 2, 2);
      rect(ctx, "#fff8de", eyeX + 1, eyeY, 1);
      rect(ctx, "#ead3bb", farX - 1, farY, 3, 2);
      rect(ctx, pupil, farX + 1, farY, 1, 2);
    }
    line(ctx, outfit.blush, [12, 17, 14, 18, 15, 18]);
    line(ctx, shade, [chinX - 2, chinY - 1, chinX, chinY, chinX + 3, chinY, chinX + 5, chinY - 1 - (shape.smile ?? 0)]);
    rect(ctx, "#e29f92", chinX + 1, chinY + 1, 3);
    if (lantern) {
      rect(ctx, edgeLight, 15, 15, 3);
      rect(ctx, edgeLight, 14, 22, 1);
      rect(ctx, "#ffd6a2", chinX + 1, chinY + 3, 4);
    }
  }

  function drawGlasses(ctx) {
    const frame = "#44394c";
    line(ctx, frame, [0, 12, 3, 11, 12, 11, 13, 13, 12, 17, 10, 18, 4, 18, 2, 17, 1, 13]);
    line(ctx, frame, [13, 13, 14, 12, 17, 12, 17, 16, 15, 17, 13, 16]);
    line(ctx, frame, [-7, 13, 0, 12, 2, 12]);
    rect(ctx, "#9696a1", 4, 11, 3);
    rect(ctx, "#b4b2b1", 15, 12, 1);
    rect(ctx, "#d9d3c7", 9, 12, 1);
  }

  function draw(ctx, { id, outfit, x, y, blink, lantern, wind = 0, slide = false }) {
    const shape = silhouettes[id] ?? silhouettes.blonde;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.5, 0.5);

    drawLocks(ctx, outfit, shape, wind, slide);
    polygon(ctx, outline, shape.face);
    polygon(ctx, outfit.skin, [-10, 9, -4, 6, 5, 5, 12, 8, 14, 13, 16, 15, 17, 16, 15, 18, 14, 22, 10, 25, 6, 26, -1, 26, -6, 23, -9, 18]);
    polygon(ctx, outfit.skinLight, [-3, 9, 3, 7, 8, 7, 12, 9, 13, 13, 15, 15, 15, 17, 13, 20, 13, 22, 8, 24, 2, 24, -3, 22, -5, 18]);
    polygon(ctx, outfit.blush, [1, 16, 4, 16, 7, 17, 8, 19, 5, 20, 1, 19, -1, 18]);
    polygon(ctx, shade, [-9, 13, -6, 13, -4, 16, -5, 20, -8, 20, -10, 18, -10, 15]);
    rect(ctx, outfit.skin, -9, 15, 3, 4);
    drawFeatures(ctx, outfit, shape, blink, lantern);
    polygon(ctx, outline, shape.hair);
    ctx.save();
    ctx.translate(1, 1);
    polygon(ctx, outfit.hair, shape.hair);
    ctx.restore();
    polygon(ctx, outfit.hairLight, shape.light);
    line(ctx, outfit.hairLight, shape.stroke);
    if (lantern && (id === "blonde" || id === "ginger")) rect(ctx, edgeLight, 11, 4, 2);
    if (shape.glasses) drawGlasses(ctx);

    ctx.restore();
  }

  window.RoratyRunnerFaces = { draw };
})();
