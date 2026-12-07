(() => {
  "use strict";

  const ink = "#28243b";
  const characters = [
    { id: "blonde", label: "Marysia" },
    { id: "fringe", label: "Hanusia" },
    { id: "curls", label: "Antoś" },
    { id: "ginger", label: "Leoś" },
    { id: "maja", label: "Maja" },
    { id: "jula", label: "Jula" },
    { id: "pawel", label: "Paweł" },
  ];

  const outfits = {
    blonde: {
      hair: "#e4ad55", hairLight: "#ffe2a0", hairShade: "#a36745", hairLength: 13,
      skin: "#f6ba8e", skinLight: "#ffdbab", blush: "#d68683",
      coat: "#ad4167", coatLight: "#e76b85", coatShade: "#702a58",
      scarf: "#67c4bd", scarfLight: "#b0e8d2", pants: "#555075", boot: "#59394e",
    },
    fringe: {
      hair: "#a3744e", hairLight: "#d8a76e", hairShade: "#6e4a42",
      skin: "#e8ad86", skinLight: "#f7cd9f", blush: "#d38983",
      coat: "#7562aa", coatLight: "#b096e0", coatShade: "#4d3e86",
      scarf: "#edac68", scarfLight: "#ffda8f", pants: "#4b536a", boot: "#483d57",
    },
    curls: {
      hair: "#403040", hairLight: "#765862", hairShade: "#322638",
      skin: "#bd805e", skinLight: "#df9f73", blush: "#a65c60",
      coat: "#ac7357", coatLight: "#dc9c6a", coatShade: "#734753",
      scarf: "#64ab70", scarfLight: "#a2d890", pants: "#435064", boot: "#51404c",
    },
    ginger: {
      hair: "#dab568", hairLight: "#ffeaac", hairShade: "#aa8148",
      skin: "#f4b58f", skinLight: "#ffdaa7", blush: "#d38580",
      coat: "#487ab6", coatLight: "#79b3d4", coatShade: "#365787",
      scarf: "#da8758", scarfLight: "#ffc680", pants: "#534d71", boot: "#443d5b",
    },
    maja: {
      hair: "#49343c", hairLight: "#856458", hairShade: "#312735", hairLength: 14,
      skin: "#d99a77", skinLight: "#f4bb91", blush: "#c37b76",
      coat: "#894bae", coatLight: "#cd86d9", coatShade: "#582c7a",
      scarf: "#63a6b0", scarfLight: "#b3ddd6", pants: "#4b4662", boot: "#45344e",
    },
    jula: {
      hair: "#22232f", hairLight: "#62637d", hairShade: "#161824", hairLength: 15,
      skin: "#eeb58f", skinLight: "#ffd6ac", blush: "#d68883",
      coat: "#252a32", coatLight: "#626977", coatShade: "#171b25",
      scarf: "#b0808c", scarfLight: "#e8b3b0", pants: "#4a4b64", boot: "#34384c",
    },
    pawel: {
      hair: "#d4bd90", hairLight: "#f6e5bb", hairShade: "#9b805f",
      skin: "#efb28b", skinLight: "#ffdab0", blush: "#d8847b",
      coat: "#bd3e47", coatLight: "#f37772", coatShade: "#812844",
      scarf: "#718690", scarfLight: "#c3d6d3", pants: "#4c4e6d", boot: "#503744",
    },
  };

  const strides = [
    { far: [-8, 0], near: [8, -1], bob: 0 },
    { far: [-5, -2], near: [5, 0], bob: 1 },
    { far: [-2, -6], near: [1, 0], bob: 1 },
    { far: [2, -6], near: [-4, 0], bob: 0 },
    { far: [8, -1], near: [-8, 0], bob: 0 },
    { far: [5, 0], near: [-5, -2], bob: 1 },
    { far: [1, 0], near: [-2, -6], bob: 1 },
    { far: [-4, 0], near: [2, -6], bob: 0 },
  ];
  const still = { far: [2, 0], near: [-3, 0], bob: 0 };
  const leaps = [
    { far: [-5, -2], near: [5, -4], bob: 0 },
    { far: [-6, -7], near: [7, -5], bob: -1 },
    { far: [-3, -5], near: [5, -2], bob: 0 },
  ];
  const trips = [
    { far: [-5, -4], near: [7, 0], bob: 2 },
    { far: [-7, -2], near: [6, 0], bob: 4 },
    { far: [3, 0], near: [-4, -1], bob: 1 },
  ];

  function rect(ctx, color, x, y, width, height) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  }

  function strokePixels(ctx, color, x, y, endX, endY, width) {
    ctx.fillStyle = color;
    const horizontal = Math.abs(endX - x);
    const vertical = Math.abs(endY - y);
    const stepX = Math.sign(endX - x);
    const stepY = Math.sign(endY - y);
    let error = horizontal - vertical;
    const offset = Math.floor(width / 2);

    while (true) {
      ctx.fillRect(x - offset, y - offset, width, width);
      if (x === endX && y === endY) break;
      const direction = 2 * error;
      if (direction > -vertical) {
        error -= vertical;
        x += stepX;
      }
      if (direction < horizontal) {
        error += horizontal;
        y += stepY;
      }
    }
  }

  function drawHairTail(ctx, outfit, x, y, wind, slide) {
    const carry = slide ? 4 : wind;
    const length = slide ? 5 : outfit.hairLength;
    const bottom = y + 10 + length;
    rect(ctx, ink, x - 8 - carry, y + 6, 8 + carry, 10);
    rect(ctx, ink, x - 10 - carry, y + 10, 9, length);
    if (!slide) rect(ctx, ink, x - 8 - carry, bottom, 5, 1);
    rect(ctx, outfit.hairShade, x - 7 - carry, y + 6, 7 + carry, 8);
    rect(ctx, outfit.hair, x - 9 - carry, y + 9, 7, slide ? 5 : length - 1);
    rect(ctx, outfit.hairLight, x - 8 - carry, y + 9, 2, slide ? 3 : length - 3);
    if (!slide) {
      rect(ctx, outfit.hairShade, x - 5 - carry, y + 14, 2, 7);
      rect(ctx, outfit.hairShade, x - 8 - carry, bottom - 2, 5, 2);
      rect(ctx, outfit.hair, x - 7 - carry, bottom - 3, 3, 2);
    }
  }

  function drawHead(ctx, id, outfit, x, y, blink) {
    ctx.save();
    ctx.translate(x, y);
    rect(ctx, ink, -5, 0, 10, 2);
    rect(ctx, ink, -7, 2, 14, 9);
    rect(ctx, ink, -5, 11, 12, 3);
    rect(ctx, ink, 7, 6, 2, 5);
    if (id === "fringe") {
      rect(ctx, ink, -8, 5, 4, 10);
      rect(ctx, outfit.hair, -7, 5, 3, 9);
      rect(ctx, outfit.hairLight, -7, 7, 1, 4);
    }
    rect(ctx, outfit.skin, -5, 4, 11, 8);
    rect(ctx, outfit.skinLight, -3, 4, 9, 6);
    rect(ctx, outfit.skinLight, 6, 7, 2, 3);
    rect(ctx, outfit.skin, -3, 12, 8, 1);
    rect(ctx, outfit.blush, 2, 9, 4, 1);
    rect(ctx, "#644454", 5, 11, 2, 1);
    rect(ctx, ink, 4, blink ? 8 : 6, 2, blink ? 1 : 2);
    if (!blink) rect(ctx, "#fff1c8", 4, 6, 1, 1);

    rect(ctx, outfit.hair, -5, 1, 10, 3);
    rect(ctx, outfit.hairShade, -6, 4, 3, 7);
    rect(ctx, outfit.hairLight, -4, 1, 5, 1);
    rect(ctx, outfit.hair, -5, 3, 8, 2);
    rect(ctx, outfit.skin, -4, 7, 2, 3);
    if (id === "blonde") {
      rect(ctx, outfit.hair, 1, 2, 5, 3);
      rect(ctx, outfit.hairLight, -5, 3, 8, 1);
      rect(ctx, outfit.hairLight, -5, 4, 2, 3);
      rect(ctx, "#ffcd96", -4, 9, 1, 1);
    } else if (id === "fringe") {
      rect(ctx, ink, 4, 1, 3, 2);
      rect(ctx, outfit.hair, -4, 3, 11, 3);
      rect(ctx, outfit.hairShade, -1, 5, 4, 2);
      rect(ctx, outfit.hairLight, -3, 2, 6, 1);
      rect(ctx, outfit.hairLight, 2, 4, 4, 1);
      rect(ctx, outfit.hair, -6, 8, 3, 4);
    } else if (id === "curls") {
      rect(ctx, ink, -5, -1, 10, 3);
      rect(ctx, outfit.hair, -6, 1, 12, 4);
      rect(ctx, outfit.hair, -6, 4, 2, 3);
      rect(ctx, outfit.hairLight, -4, 1, 7, 1);
      rect(ctx, outfit.hairLight, -1, 2, 4, 1);
      rect(ctx, outfit.hairShade, 3, 4, 3, 1);
    } else if (id === "ginger") {
      rect(ctx, ink, -6, -1, 4, 4);
      rect(ctx, ink, -8, 0, 3, 3);
      rect(ctx, ink, 1, -2, 4, 3);
      rect(ctx, outfit.hair, -6, 0, 11, 4);
      rect(ctx, outfit.hair, 5, 2, 2, 3);
      rect(ctx, outfit.hairLight, -5, 0, 3, 1);
      rect(ctx, outfit.hairLight, -2, 2, 6, 1);
      rect(ctx, outfit.hairLight, 2, -1, 2, 3);
      rect(ctx, "#b87164", 5, 9, 1, 1);
    } else if (id === "maja") {
      rect(ctx, outfit.hair, -6, 3, 11, 2);
      rect(ctx, outfit.hair, -6, 5, 3, 7);
      rect(ctx, outfit.hairLight, -5, 2, 6, 1);
      rect(ctx, outfit.hairLight, -6, 4, 1, 5);
      rect(ctx, outfit.hairShade, 4, 3, 2, 2);
    } else if (id === "jula") {
      rect(ctx, outfit.hair, -6, 3, 12, 2);
      rect(ctx, outfit.hair, -6, 5, 4, 7);
      rect(ctx, outfit.hairShade, -4, 7, 2, 5);
      rect(ctx, outfit.hairLight, -4, 2, 7, 1);
      rect(ctx, outfit.hairLight, -5, 4, 1, 6);
      rect(ctx, outfit.hair, 3, 4, 3, 2);
    } else if (id === "pawel") {
      rect(ctx, ink, -3, -1, 7, 2);
      rect(ctx, outfit.hair, -6, 1, 11, 3);
      rect(ctx, outfit.hairLight, -3, 0, 6, 1);
      rect(ctx, outfit.hairLight, -4, 2, 7, 1);
      rect(ctx, outfit.hairShade, -5, 4, 2, 3);
      rect(ctx, outfit.hair, 4, 2, 2, 2);
    }
    ctx.restore();
  }

  function drawLeg(ctx, outfit, hipX, hipY, foot, far) {
    const [footX, footY] = foot;
    const kneeX = Math.round((hipX + footX) / 2) + 1;
    const kneeY = Math.min(Math.round((hipY + footY) / 2), footY - 3);
    strokePixels(ctx, ink, hipX, hipY, kneeX, kneeY, 6);
    strokePixels(ctx, ink, kneeX, kneeY, footX, footY - 3, 5);
    strokePixels(ctx, far ? "#38364c" : outfit.pants, hipX, hipY, kneeX, kneeY, 4);
    strokePixels(ctx, far ? "#38364c" : outfit.pants, kneeX, kneeY, footX, footY - 3, 3);
    rect(ctx, ink, footX - 2, footY - 5, 7, 5);
    rect(ctx, outfit.boot, footX - 1, footY - 4, 4, 3);
    rect(ctx, far ? "#5c5264" : "#8d7783", footX - 1, footY - 4, 3, 1);
    rect(ctx, far ? "#39354a" : "#564b61", footX - 2, footY - 1, 7, 1);
  }

  function drawLantern(ctx, x, y, time) {
    rect(ctx, "#443147", x - 2, y - 7, 5, 4);
    rect(ctx, "#af774c", x - 1, y - 7, 3, 1);
    rect(ctx, "#6e4750", x - 4, y - 4, 9, 8);
    rect(ctx, "#eb9751", x - 3, y - 3, 7, 6);
    rect(ctx, "#ffcf65", x - 2, y - 2, 5, 5);
    rect(ctx, "#fff0a7", x - 1, y - 1, 3, 3);
    rect(ctx, "#fff8cb", x, y - (Math.floor(time * 9) % 2), 1, 2);
    rect(ctx, "#593c4c", x - 4, y + 3, 9, 2);
    rect(ctx, "#d69d60", x - 2, y + 3, 5, 1);
    rect(ctx, "#f5c780", x - 3, y - 4, 6, 1);
  }

  function drawUpright(ctx, id, outfit, action, time, lantern) {
    const moving = action === "run" || action === "enter";
    const frame = Math.floor(time * (action === "enter" ? 9 : 13)) % strides.length;
    let pose = still;
    if (moving) pose = strides[frame];
    if (action === "jump") pose = leaps[Math.min(Math.floor(time * 7), leaps.length - 1)];
    if (action === "stumble") pose = trips[Math.min(Math.floor(time * 9), trips.length - 1)];
    const bob = pose.bob + (action === "idle" ? Math.floor(time * 2) % 2 : 0);
    const lean = moving || action === "jump" ? 2 : action === "stumble" ? -2 : 0;
    const wind = moving ? (frame % 4 < 2 ? 2 : 1) : 0;
    const headY = -35 + bob;
    const shoulderY = -23 + bob;
    const handX = action === "stumble" ? 11 : 10 + (moving ? Math.floor(frame / 4) : 0);
    const handY = action === "stumble" ? -24 : -21 + bob + (frame % 2);

    drawLeg(ctx, outfit, 2, -11 + bob, pose.far, true);
    drawLeg(ctx, outfit, -2, -11 + bob, pose.near, false);

    const scarfX = -8 - wind + lean;
    rect(ctx, ink, scarfX - 2, shoulderY - 1, 8 + wind, 4);
    rect(ctx, outfit.scarf, scarfX - 1, shoulderY, 8 + wind, 2);
    rect(ctx, outfit.scarfLight, scarfX - 1, shoulderY, 3, 1);
    rect(ctx, ink, lean - 6, shoulderY + 1, 12, 11);
    rect(ctx, ink, lean - 7, shoulderY + 6, 14, 8);
    rect(ctx, outfit.coatShade, lean - 6, shoulderY + 4, 12, 9);
    rect(ctx, outfit.coat, lean - 5, shoulderY + 2, 10, 10);
    rect(ctx, outfit.coatLight, lean - 4, shoulderY + 3, 2, 7);
    rect(ctx, outfit.coatLight, lean + 1, shoulderY + 8, 3, 1);
    rect(ctx, outfit.coatShade, lean + 3, shoulderY + 8, 1, 3);
    rect(ctx, "#ffcb94", lean, shoulderY + 5, 1, 1);
    rect(ctx, "#f7b981", lean, shoulderY + 8, 1, 1);

    if (outfit.hairLength) drawHairTail(ctx, outfit, lean + 1, headY, wind, false);
    const blink = action === "stumble" || Math.floor(time * 12) % 47 === 45;
    drawHead(ctx, id, outfit, lean + 1, headY, blink);
    rect(ctx, ink, lean - 5, shoulderY + 1, 10, 4);
    rect(ctx, outfit.scarf, lean - 5, shoulderY + 1, 9, 3);
    rect(ctx, outfit.scarfLight, lean - 4, shoulderY + 1, 7, 1);
    strokePixels(ctx, ink, lean + 3, shoulderY + 6, handX, handY, 5);
    strokePixels(ctx, outfit.coat, lean + 3, shoulderY + 6, handX, handY, 3);
    rect(ctx, outfit.coatLight, handX - 3, handY, 2, 2);
    rect(ctx, ink, handX, handY - 2, 4, 4);
    rect(ctx, outfit.scarf, handX + 1, handY - 1, 2, 2);
    if (lantern) drawLantern(ctx, handX + 3, handY + 6, time);
  }

  function drawSlide(ctx, id, outfit, time, lantern) {
    drawLeg(ctx, outfit, -3, -6, [8, -1], true);
    drawLeg(ctx, outfit, -1, -5, [12, 0], false);
    rect(ctx, ink, -10, -13, 14, 10);
    rect(ctx, ink, -12, -9, 14, 7);
    rect(ctx, outfit.coatShade, -11, -8, 13, 5);
    rect(ctx, outfit.coat, -9, -12, 12, 7);
    rect(ctx, outfit.coatLight, -8, -11, 9, 2);
    rect(ctx, outfit.coatLight, -9, -8, 4, 2);
    rect(ctx, "#f7b981", -3, -6, 1, 1);

    const flutter = Math.floor(time * 12) % 2;
    rect(ctx, ink, -14, -12 - flutter, 12, 4);
    rect(ctx, outfit.scarf, -13, -11 - flutter, 12, 2);
    rect(ctx, outfit.scarfLight, -12, -11 - flutter, 7, 1);
    if (outfit.hairLength) drawHairTail(ctx, outfit, 2, -17, flutter, true);
    drawHead(ctx, id, outfit, 4, -17, false);
    rect(ctx, outfit.scarf, 0, -6, 8, 2);
    rect(ctx, outfit.scarfLight, 2, -6, 6, 1);
    strokePixels(ctx, ink, -4, -6, 12, -7, 4);
    strokePixels(ctx, outfit.coat, -4, -6, 12, -7, 2);
    rect(ctx, outfit.coatLight, -3, -7, 7, 1);
    rect(ctx, outfit.scarf, 11, -8, 3, 2);
    if (lantern) drawLantern(ctx, 15, -8, time);
  }

  function drawCharacter(ctx, { id, x, y, action = "idle", time = 0, scale = 1, opacity = 1, lantern = true }) {
    const character = Object.hasOwn(outfits, id) ? id : "blonde";
    const outfit = outfits[character];
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
    ctx.globalAlpha *= opacity;
    if (action === "slide") {
      drawSlide(ctx, character, outfit, time, lantern);
    } else {
      drawUpright(ctx, character, outfit, action, time, lantern);
    }
    ctx.restore();
  }

  function snow(paint, level) {
    const low = level === 0 ? "#617496" : "#7485a7";
    paint("#393c59", 0, 11, 28, 3);
    paint(low, 1, 8, 25, 4);
    paint(low, 4, 5, 20, 6);
    paint("#a4b7c8", 5, 4, 19, 3);
    paint("#a4b7c8", 8, 2, 12, 6);
    paint("#e4ecf1", 10, 1, 9, 3);
    paint("#fff4e7", 13, 0, 4, 2);
    paint("#e2e8ee", 4, 7, 10, 2);
    paint("#e2e8ee", 8, 5, 10, 2);
    paint("#a5bacd", 16, 8, 7, 2);
    paint("#b9ccd7", 18, 5, 3, 1);
    paint("#d6dce1", 4, 9, 3, 1);
    paint("#a6b8c8", 2, 11, 9, 1);
    paint("#536684", 19, 11, 7, 1);
  }

  function sled(paint) {
    paint("#43324a", 1, 13, 27, 1);
    paint("#d2986b", 2, 12, 24, 1);
    paint("#693e4f", 6, 5, 3, 7);
    paint("#693e4f", 20, 6, 3, 6);
    paint("#a76459", 7, 7, 1, 5);
    paint("#a76459", 21, 8, 1, 4);
    paint("#572f4a", 2, 2, 22, 6);
    paint("#a95357", 2, 3, 22, 3);
    paint("#d18462", 4, 2, 18, 2);
    paint("#ffc88c", 5, 2, 6, 1);
    paint("#eedbd5", 9, 1, 9, 2);
    paint("#f0e2d9", 13, 0, 4, 1);
    paint("#dba780", 24, 10, 3, 2);
    paint("#87515b", 26, 8, 2, 3);
    paint("#e6b287", 24, 7, 3, 1);
    paint("#8b616e", 2, 12, 4, 1);
    paint("#c4c1cc", 4, 11, 5, 1);
    paint("#c4c1cc", 17, 11, 5, 1);
  }

  function branch(paint) {
    paint("#463447", 16, 5, 12, 5);
    paint("#463447", 8, 8, 14, 4);
    paint("#463447", 0, 10, 13, 4);
    paint("#79515b", 15, 6, 13, 3);
    paint("#79515b", 7, 9, 13, 2);
    paint("#8a5d65", 1, 11, 10, 2);
    paint("#623f51", 6, 6, 3, 4);
    paint("#623f51", 3, 4, 3, 3);
    paint("#714f5e", 20, 2, 3, 4);
    paint("#714f5e", 23, 0, 2, 3);
    paint("#b9c9d5", 17, 5, 10, 2);
    paint("#e3e5e9", 19, 5, 7, 1);
    paint("#b7c8d1", 10, 8, 7, 1);
    paint("#dddde2", 1, 10, 10, 1);
    paint("#9caec2", 4, 4, 2, 1);
    paint("#c5d2d7", 23, 0, 2, 1);
  }

  function awning(paint) {
    paint("#352c45", 0, 0, 28, 13);
    paint("#794057", 1, 1, 26, 10);
    paint("#dc936c", 1, 1, 26, 1);
    paint("#a45464", 1, 2, 26, 5);
    paint("#c87370", 1, 2, 26, 2);
    for (const stripe of [3, 11, 19]) {
      paint("#e4a581", stripe, 2, 4, 6);
      paint("#f5c398", stripe, 2, 3, 2);
      paint("#bb796c", stripe + 1, 7, 4, 4);
      paint("#99596a", stripe + 1, 11, 4, 3);
    }
    paint("#a96871", 1, 10, 3, 1);
    paint("#a96871", 8, 10, 3, 1);
    paint("#a96871", 16, 10, 3, 1);
    paint("#a96871", 24, 10, 3, 1);
    paint("#e4dbe0", 2, 0, 9, 1);
    paint("#d1ccd7", 20, 0, 5, 1);
  }

  const obstacles = { snow, sled, branch, awning };
  const obstacleSprites = new Map();

  function getObstacleSprite({ kind, width, height, level = 0 }) {
    if (!Object.hasOwn(obstacles, kind)) return;
    const key = `${kind}:${width}:${height}:${level}`;
    if (obstacleSprites.has(key)) return obstacleSprites.get(key);

    // Reserve one pixel on each edge for the outline.
    const shape = document.createElement("canvas");
    shape.width = width + 2;
    shape.height = height + 2;
    const shapeContext = shape.getContext("2d");
    const paint = (color, dx, dy, w, h) => {
      const x1 = Math.round(dx * width / 28);
      const y1 = Math.round(dy * height / 14);
      const x2 = Math.round((dx + w) * width / 28);
      const y2 = Math.round((dy + h) * height / 14);
      rect(shapeContext, color, x1 + 1, y1 + 1, x2 - x1, y2 - y1);
    };
    obstacles[kind](paint, level);

    const contour = document.createElement("canvas");
    contour.width = shape.width;
    contour.height = shape.height;
    const contourContext = contour.getContext("2d");
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      contourContext.drawImage(shape, dx, dy);
    }
    contourContext.globalCompositeOperation = "source-in";
    rect(contourContext, "#df675ee6", 0, 0, contour.width, contour.height);
    contourContext.globalCompositeOperation = "destination-out";
    contourContext.drawImage(shape, 0, 0);

    const sprite = { shape, contour };
    obstacleSprites.set(key, sprite);
    return sprite;
  }

  function drawObstacle(ctx, obstacle) {
    const sprite = getObstacleSprite(obstacle);
    if (!sprite) return;
    const left = Math.round(obstacle.x);
    const top = Math.round(obstacle.y);
    if (obstacle.kind === "branch") {
      const end = left + obstacle.width;
      strokePixels(ctx, "#453b4c", end + 4, top + 8, end + 8, top + 60, 6);
      strokePixels(ctx, "#6a5158", end + 3, top + 11, end + 6, top + 54, 2);
      strokePixels(ctx, "#533f52", end - 3, top + 21, end + 6, top + 16, 5);
    }
    ctx.drawImage(sprite.shape, left - 1, top - 1);
  }

  function drawObstacleContour(ctx, obstacle) {
    const sprite = getObstacleSprite(obstacle);
    if (!sprite) return;
    ctx.drawImage(sprite.contour, Math.round(obstacle.x) - 1, Math.round(obstacle.y) - 1);
  }

  function drawMatch(ctx, { x, y, time = 0 }) {
    const left = Math.round(x);
    const top = Math.round(y + Math.sin(time * 4) * 2);
    const pulse = Math.floor(time * 7) % 4;
    ctx.save();
    ctx.translate(left, top);
    ctx.globalAlpha *= 0.19;
    rect(ctx, "#ffc362", -6, -8, 13, 17);
    rect(ctx, "#ffc362", -8, -6, 17, 13);
    ctx.restore();

    ctx.save();
    ctx.translate(left, top);
    strokePixels(ctx, "#593c49", -5, 5, 3, -4, 4);
    strokePixels(ctx, "#e2a56d", -5, 5, 2, -3, 2);
    strokePixels(ctx, "#fff0b0", -4, 4, 2, -3, 1);
    rect(ctx, "#8c4350", 1, -6, 5, 5);
    rect(ctx, "#f48b67", 2, -6, 3, 4);
    rect(ctx, "#ffc98d", 3, -6, 2, 2);
    rect(ctx, "#fff0bb", -6, -4 - pulse, 2, 1);
    rect(ctx, "#fff0bb", -6, -5 - pulse, 1, 3);
    rect(ctx, "#ffd489", 7, 1 + pulse, 1, 1);
    rect(ctx, "#ffd489", -1, 8 - pulse, 1, 1);
    ctx.restore();
  }

  window.RoratySprites = { characters, drawCharacter, drawObstacle, drawObstacleContour, drawMatch };
})();
