(() => {
  "use strict";

  const ink = "#29263b";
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
      hair: "#e5b675", hairLight: "#ffe9ba", hairShade: "#a57c57", hairLength: 13,
      skin: "#efb29a", skinLight: "#ffdbb9", blush: "#df9394", iris: "#6a97ac",
      coat: "#ad446c", coatLight: "#e47698", coatShade: "#773754", coatHem: 14,
      scarf: "#64bfbc", scarfLight: "#b4e7d6", pants: "#555075", boot: "#59394e",
    },
    fringe: {
      hair: "#aa865d", hairLight: "#e1bc88", hairShade: "#795948",
      skin: "#e7ae98", skinLight: "#f9d1b3", blush: "#d98a8c", iris: "#658698",
      coat: "#9881bb", coatLight: "#c8ade3", coatShade: "#65548d", coatHem: 14,
      scarf: "#ba9dca", scarfLight: "#dfc7de", mitten: "#f2bc77", pants: "#4b536a", boot: "#483d57",
    },
    curls: {
      hair: "#34323e", hairLight: "#59576c", hairShade: "#252532",
      skin: "#d4967d", skinLight: "#efba96", blush: "#bf797b", iris: "#735460", brow: "#503a40",
      coat: "#9b684f", coatLight: "#d49a71", coatShade: "#694c50",
      scarf: "#64ab70", scarfLight: "#a2d890", pants: "#435064", boot: "#51404c",
    },
    ginger: {
      hair: "#c3a16c", hairLight: "#f2d69a", hairShade: "#957151",
      skin: "#efb58f", skinLight: "#ffdbb0", blush: "#dc9087", iris: "#7d6d6e",
      coat: "#4476ad", coatLight: "#82b6d2", coatShade: "#365483",
      scarf: "#da8758", scarfLight: "#ffc680", pants: "#534d71", boot: "#443d5b",
    },
    maja: {
      hair: "#513b40", hairLight: "#8d675b", hairShade: "#372c38", hairLength: 14,
      skin: "#db9d83", skinLight: "#f7c39f", blush: "#ca8784", iris: "#795654",
      coat: "#854d9c", coatLight: "#be81ce", coatShade: "#5b3679", coatHem: 13,
      scarf: "#658da8", scarfLight: "#a4c7da", mitten: "#b2d8e9", pants: "#4b4662", boot: "#45344e",
    },
    jula: {
      hair: "#2b2b36", hairLight: "#777982", hairShade: "#1d202c", hairLength: 15,
      skin: "#e9ab92", skinLight: "#fbd1ad", blush: "#d38a89", iris: "#6f5057", brow: "#493740",
      coat: "#31333e", coatLight: "#7c7d8b", coatShade: "#212435", coatHem: 14, quilted: true,
      scarf: "#a87589", scarfLight: "#dfafbd", pants: "#4a4b64", boot: "#34384c",
    },
    pawel: {
      hair: "#9b826a", hairLight: "#c9ad8a", hairShade: "#725b51",
      skin: "#e9ae98", skinLight: "#fbd2b1", blush: "#d5918e", iris: "#757c87",
      coat: "#b6424f", coatLight: "#e67678", coatShade: "#7f384f",
      scarf: "#718690", scarfLight: "#c3d6d3", pants: "#4c4e6d", boot: "#503744", glasses: true,
    },
  };

  const strides = [
    { far: [-8, -1], near: [8, 0], bob: 0 },
    { far: [-6.5, -3], near: [6.5, 0], bob: 0.5 },
    { far: [-4, -5.5], near: [4, 0], bob: 1 },
    { far: [-0.5, -6.5], near: [0.5, 0], bob: 1 },
    { far: [3, -5.5], near: [-3, 0], bob: 0.5 },
    { far: [6.5, -3], near: [-6.5, 0], bob: 0 },
    { far: [8, 0], near: [-8, -1], bob: 0 },
    { far: [6.5, 0], near: [-6.5, -3], bob: 0.5 },
    { far: [4, 0], near: [-4, -5.5], bob: 1 },
    { far: [0.5, 0], near: [-0.5, -6.5], bob: 1 },
    { far: [-3, 0], near: [3, -5.5], bob: 0.5 },
    { far: [-6.5, 0], near: [6.5, -3], bob: 0 },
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

  function strokePixels(ctx, color, x, y, endX, endY, width, density = 1) {
    ctx.fillStyle = color;
    x = Math.round(x * density);
    y = Math.round(y * density);
    endX = Math.round(endX * density);
    endY = Math.round(endY * density);
    width = Math.round(width * density);
    const horizontal = Math.abs(endX - x);
    const vertical = Math.abs(endY - y);
    const stepX = Math.sign(endX - x);
    const stepY = Math.sign(endY - y);
    let error = horizontal - vertical;
    const offset = Math.floor(width / 2);

    while (true) {
      ctx.fillRect((x - offset) / density, (y - offset) / density, width / density, width / density);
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

  function shape(ctx, color, vertices) {
    // Sample at the centers of the finer pixels, independent of canvas scale.
    const first = Math.floor(Math.min(...vertices.map((vertex) => vertex[1])) * 2);
    const last = Math.ceil(Math.max(...vertices.map((vertex) => vertex[1])) * 2);
    const crossings = [];
    ctx.fillStyle = color;
    for (let row = first; row < last; row++) {
      const sampleY = (row + 0.5) / 2;
      crossings.length = 0;
      for (let index = 0; index < vertices.length; index++) {
        const [ax, ay] = vertices[index];
        const [bx, by] = vertices[(index + 1) % vertices.length];
        if ((ay > sampleY) === (by > sampleY)) continue;
        crossings.push(ax + (bx - ax) * (sampleY - ay) / (by - ay));
      }
      crossings.sort((left, right) => left - right);
      for (let index = 0; index < crossings.length; index += 2) {
        const left = Math.ceil(crossings[index] * 2 - 0.5);
        const right = Math.ceil(crossings[index + 1] * 2 - 0.5);
        ctx.fillRect(left / 2, row / 2, (right - left) / 2, 0.5);
      }
    }
  }

  function drawLeg(ctx, outfit, hipX, hipY, foot, far) {
    const [footX, footY] = foot;
    const kneeX = Math.round(hipX + footX + 2.5) / 2;
    const kneeY = Math.min(Math.round(hipY + footY) / 2, footY - 3.5);
    const cuffX = footX - 0.5;
    const cuffY = footY - 3.5;
    const shadow = far ? "#38374c" : "#403b55";
    strokePixels(ctx, ink, hipX, hipY, kneeX, kneeY, 5.5, 2);
    strokePixels(ctx, ink, kneeX, kneeY, cuffX, cuffY, 4.5, 2);
    strokePixels(ctx, far ? shadow : outfit.pants, hipX, hipY, kneeX, kneeY, 4, 2);
    strokePixels(ctx, shadow, kneeX, kneeY, cuffX, cuffY, 3, 2);
    if (!far) {
      strokePixels(ctx, "#93849e6b", hipX + 0.5, hipY + 1, kneeX + 0.5, kneeY, 0.5, 2);
      strokePixels(ctx, "#756b89", kneeX + 0.5, kneeY + 0.5, cuffX + 0.5, cuffY + 0.5, 0.5, 2);
    }

    shape(ctx, ink, [
      [footX - 2.5, footY - 4.5], [footX + 2, footY - 4.5], [footX + 2.5, footY - 2.5],
      [footX + 4, footY - 2], [footX + 5, footY - 1], [footX + 4.5, footY], [footX - 2.5, footY]
    ]);
    shape(ctx, outfit.boot, [
      [footX - 2, footY - 4], [footX + 1.5, footY - 4], [footX + 2, footY - 2],
      [footX + 4, footY - 1.5], [footX + 4.5, footY - 1], [footX - 2, footY - 1]
    ]);
    rect(ctx, far ? "#6c5a6c" : "#aa8790", footX - 1.5, footY - 3.5, 3, 0.5);
    rect(ctx, far ? "#4c465a" : "#706277", footX - 2, footY - 0.5, 6, 0.5);
    if (!far) {
      rect(ctx, "#b298a4", footX - 0.5, footY - 2.5, 1.5, 0.5);
      rect(ctx, "#827482", footX + 2, footY - 1.5, 1.5, 0.5);
    }
  }

  function drawLantern(ctx, x, y, time) {
    const lx = x - 4;
    const ly = y - 4;
    rect(ctx, "#50374b", x - 2, ly - 3, 4.5, 1);
    rect(ctx, "#c39876", x - 1.5, ly - 3, 3.5, 0.5);
    rect(ctx, "#8d5a50", x - 2, ly - 2.5, 0.5, 2);
    rect(ctx, "#936251", x + 2, ly - 2.5, 0.5, 2);

    shape(ctx, "#4e3546", [
      [lx + 1.5, ly], [lx + 3, ly - 1], [lx + 5, ly - 1], [lx + 7, ly], [lx + 7, ly + 1],
      [lx + 8.5, ly + 2.5], [lx + 8.5, ly + 6.5], [lx + 7, ly + 7.5],
      [lx + 7, ly + 8.5], [lx + 1, ly + 8.5], [lx + 1, ly + 7.5], [lx, ly + 6.5],
      [lx, ly + 2.5], [lx + 1.5, ly + 1]
    ]);
    shape(ctx, "#d08c5f", [
      [lx + 2, ly + 0.5], [lx + 3, ly - 0.5], [lx + 5, ly - 0.5], [lx + 6.5, ly + 0.5],
      [lx + 6.5, ly + 1], [lx + 2, ly + 1]
    ]);
    rect(ctx, "#f5ca87", lx + 2.5, ly, 3, 0.5);
    shape(ctx, "#da935c", [
      [lx + 1.5, ly + 2], [lx + 7, ly + 2], [lx + 8, ly + 3],
      [lx + 8, ly + 6.5], [lx + 6.5, ly + 7.5], [lx + 2, ly + 7.5], [lx + 0.5, ly + 6.5],
      [lx + 0.5, ly + 3]
    ]);

    rect(ctx, "#a66453", lx + 1, ly + 3, 0.5, 3.5);
    rect(ctx, "#f8bb69", lx + 1.5, ly + 2.5, 5.5, 4);
    rect(ctx, "#f6ca7b", lx + 2.5, ly + 3, 3.5, 4);
    rect(ctx, "#fff0a5", lx + 3, ly + 4, 2.5, 2.5);
    const flameTop = Math.floor(time * 10) % 3 === 1 ? 3.5 : 4;
    rect(ctx, "#fff9dc", lx + 4, ly + flameTop, 1, 6 - flameTop);
    rect(ctx, "#fff6bf", lx + 3.5, ly + 6, 2, 0.5);
    rect(ctx, "#b77a57", lx + 6.5, ly + 2, 0.5, 5);
    rect(ctx, "#ffdf9a", lx + 7, ly + 3, 0.5, 2.5);
    rect(ctx, "#f5b770", lx + 2, ly + 7.5, 4.5, 0.5);
    rect(ctx, "#a36f5a", lx + 1, ly + 8, 6, 0.5);
  }

  function drawCoat(ctx, outfit, x, y, sway, lantern) {
    const hem = outfit.coatHem ?? 12;
    const flapX = x - 6 - sway;
    shape(ctx, ink, [
      [x - 3.5, y + 0.5], [x + 3.5, y + 1], [x + 6, y + 3.5], [x + 6.5, y + 8],
      [x + 5, y + hem - 0.5], [x + 1, y + hem + 0.5], [flapX, y + hem - 0.5],
      [flapX - 1, y + hem - 1.5], [x - 6, y + 6], [x - 6.5, y + 3]
    ]);
    shape(ctx, outfit.coatShade, [
      [x - 3.5, y + 1], [x + 3, y + 1.5], [x + 5.5, y + 4], [x + 6, y + 7.5],
      [x + 4.5, y + hem - 1], [x + 1, y + hem], [flapX, y + hem - 1],
      [flapX - 0.5, y + hem - 1.5], [x - 5.5, y + 6], [x - 6, y + 3]
    ]);
    shape(ctx, outfit.coat, [
      [x - 3, y + 1.5], [x + 3, y + 2], [x + 5, y + 4], [x + 4.5, y + 7.5],
      [x + 3.5, y + hem - 2], [x + 0.5, y + hem - 1.5], [flapX + 1, y + hem - 2],
      [x - 5, y + 7], [x - 4.5, y + 3]
    ]);
    shape(ctx, "#f9c6a824", [
      [x - 3.5, y + 2.5], [x + 0.5, y + 2.5], [x + 0.5, y + 5],
      [x - 1, y + 8], [x - 3.5, y + 8.5], [x - 4, y + 5]
    ]);
    strokePixels(ctx, outfit.coatLight, x - 4.5, y + 6, x - 4, y + 3.5, 0.5, 2);
    strokePixels(ctx, outfit.coatLight, flapX + 1, y + hem - 2, x - 3, y + hem - 2.5, 0.5, 2);
    if (outfit.quilted) {
      strokePixels(ctx, outfit.coatLight, x - 4.5, y + 5, x + 3, y + 6, 0.5, 2);
      strokePixels(ctx, outfit.coatLight, x - 4.5, y + 7.5, x + 3, y + 8.5, 0.5, 2);
      strokePixels(ctx, outfit.coatLight, x - 5, y + 10, x + 3, y + 11, 0.5, 2);
    }
    const fastener = lantern ? "#e4b088" : "#ac8b8b";
    strokePixels(ctx, outfit.coatShade, x + 1.5, y + 4, x + 0.5, y + hem - 2.5, 0.5, 2);
    rect(ctx, fastener, x + 1.5, y + 6.5, 0.5, 0.5);
    rect(ctx, fastener, x + 1, y + hem - 3.5, 0.5, 0.5);
    strokePixels(ctx, outfit.coatShade, x - 4.5, y + 8.5, x - 2, y + 9.5, 1, 2);
    strokePixels(ctx, outfit.coatLight, x - 4, y + 8.5, x - 2, y + 9, 0.5, 2);
  }

  function drawScarfTail(ctx, outfit, x, y, wind, lift) {
    const tailX = x - 12 - wind;
    const tailY = y - lift;
    shape(ctx, ink, [
      [x - 3, y + 0.5], [x, y + 1.5], [x - 2, y + 4], [x - 7, y + 3.5],
      [tailX, tailY + 2], [tailX - 0.5, tailY], [tailX + 1, tailY - 0.5], [x - 8, y + 1]
    ]);
    shape(ctx, outfit.scarf, [
      [x - 3, y + 1], [x - 0.5, y + 1.5], [x - 2.5, y + 3.5], [x - 7, y + 3],
      [tailX, tailY + 1.5], [tailX + 0.5, tailY], [x - 8, y + 1.5]
    ]);
    strokePixels(ctx, outfit.scarfLight, tailX + 1, tailY + 0.5, x - 6, y + 2, 0.5, 2);
    rect(ctx, outfit.scarfLight, tailX - 0.5, tailY + 0.5, 0.5, 0.5);
    rect(ctx, outfit.scarf, tailX - 0.5, tailY + 1.5, 1, 0.5);
  }

  function drawScarfCollar(ctx, outfit, x, y) {
    shape(ctx, ink, [
      [x - 5.5, y + 0.5], [x + 5, y + 0.5], [x + 5.5, y + 3],
      [x + 3, y + 4.5], [x - 4, y + 4], [x - 5.5, y + 2.5]
    ]);
    shape(ctx, outfit.scarf, [
      [x - 5, y + 1], [x + 4.5, y + 1], [x + 5, y + 2.5],
      [x + 2.5, y + 4], [x - 3.5, y + 3.5], [x - 5, y + 2]
    ]);
    strokePixels(ctx, outfit.scarfLight, x - 4.5, y + 1.5, x + 3.5, y + 1.5, 0.5, 2);
    strokePixels(ctx, outfit.scarfLight, x - 2.5, y + 2, x + 0.5, y + 3, 0.5, 2);
  }

  function drawMittens(ctx, outfit, x, y, lit) {
    const mitten = outfit.mitten ?? outfit.scarf;
    shape(ctx, ink, [[x - 1.5, y], [x - 0.5, y - 2], [x + 2.5, y - 2],
      [x + 4, y - 1], [x + 4, y + 1], [x + 2.5, y + 2], [x - 0.5, y + 1.5]]);
    shape(ctx, mitten, [[x - 1, y], [x, y - 1.5], [x + 2.5, y - 1.5],
      [x + 3.5, y - 0.5], [x + 3.5, y + 1], [x + 2, y + 1.5], [x, y + 1]]);
    rect(ctx, lit ? "#f8d098" : outfit.scarfLight, x + 0.5, y - 1.5, 1.5, 0.5);
    rect(ctx, outfit.scarfLight, x + 2.5, y - 0.5, 0.5, 0.5);
  }

  function drawSleeve(ctx, outfit, x, y, elbowX, elbowY, handX, handY, lantern) {
    strokePixels(ctx, ink, x, y, elbowX, elbowY, 5, 2);
    strokePixels(ctx, ink, elbowX, elbowY, handX, handY, 4, 2);
    strokePixels(ctx, outfit.coatShade, x, y, elbowX, elbowY, 4, 2);
    strokePixels(ctx, outfit.coatShade, elbowX, elbowY, handX, handY, 3, 2);
    strokePixels(ctx, outfit.coat, x + 0.5, y - 0.5, elbowX + 0.5, elbowY - 0.5, 3, 2);
    strokePixels(ctx, outfit.coat, elbowX, elbowY - 0.5, handX, handY - 0.5, 2, 2);
    strokePixels(ctx, outfit.coatLight, x + 0.5, y - 1.5, elbowX + 0.5, elbowY - 1.5, 0.5, 2);
    strokePixels(ctx, lantern ? "#f2ba8b" : outfit.coatLight, handX - 2, handY - 1.5, handX - 2, handY, 0.5, 2);
    drawMittens(ctx, outfit, handX, handY, lantern);
  }

  function drawUpright(ctx, id, outfit, action, time, lantern) {
    const moving = action === "run" || action === "enter";
    const frame = Math.floor(time * (action === "enter" ? 14 : 19)) % strides.length;
    let pose = still;
    if (moving) pose = strides[frame];
    if (action === "jump") pose = leaps[Math.min(Math.floor(time * 7), leaps.length - 1)];
    if (action === "stumble") pose = trips[Math.min(Math.floor(time * 9), trips.length - 1)];
    const breath = action === "idle" ? Math.floor(time * 2) % 2 * 0.5 : 0;
    const bob = pose.bob + breath;
    const lean = moving || action === "jump" ? 1.5 : action === "stumble" ? -1.5 : 0;
    const swing = moving ? Math.round(Math.sin(frame * Math.PI / 6) * 2) / 2 : 0;
    const wind = moving ? 2 + swing : action === "jump" ? 2 : 0;
    const shoulderY = -23 + bob;
    const handX = action === "stumble" ? 10.5 : 9.5 + swing;
    const handY = action === "stumble" ? -23.5 : -21 + bob + (moving ? Math.abs(swing) : 0);
    const blink = action === "stumble" || Math.floor(time * 12) % 47 === 45;

    drawLeg(ctx, outfit, lean + 1, -11 + bob, pose.far, true);
    drawLeg(ctx, outfit, lean - 1.5, -11 + bob, pose.near, false);
    drawScarfTail(ctx, outfit, lean, shoulderY, wind, moving ? 1.5 - swing : 0);

    const otherHandX = lean - 6.5 - swing;
    const otherHandY = shoulderY + 8 + swing;
    strokePixels(ctx, ink, lean - 4, shoulderY + 4, otherHandX, otherHandY, 4, 2);
    strokePixels(ctx, outfit.coatShade, lean - 4.5, shoulderY + 4, otherHandX, otherHandY, 3, 2);
    rect(ctx, outfit.mitten ?? outfit.scarf, otherHandX - 1, otherHandY, 2, 1.5);
    drawCoat(ctx, outfit, lean, shoulderY, moving ? 1 + swing : 0, lantern);

    window.RoratyRunnerFaces.draw(ctx, {
      id, outfit, x: lean + 1, y: -35 + bob, blink, lantern, wind: Math.round(wind), slide: false
    });
    drawScarfCollar(ctx, outfit, lean, shoulderY);
    drawSleeve(ctx, outfit, lean + 2, shoulderY + 5, lean + 5.5, shoulderY + 8, handX, handY, lantern);
    const light = { x: handX + 3 + swing * 0.5, y: handY + 6 };
    light.x = Math.round(light.x * 2) / 2;
    if (lantern) drawLantern(ctx, light.x, light.y, time);
    return light;
  }

  function drawSlide(ctx, id, outfit, time, lantern) {
    const flutter = Math.floor(time * 14) % 2;
    drawLeg(ctx, outfit, -3, -6.5, [8, -1.5], true);
    drawLeg(ctx, outfit, -1, -5.5, [12, 0], false);
    drawScarfTail(ctx, outfit, -1, -10.5, 1, 1 + flutter * 0.5);
    shape(ctx, ink, [[-12.5, -9], [-9.5, -12], [-2, -13.5], [4, -11.5], [4, -7],
      [2, -4], [-8.5, -2.5], [-12, -3.5], [-13, -6]]);
    shape(ctx, outfit.coatShade, [[-12, -8.5], [-9.5, -11.5], [-2, -13], [3.5, -11],
      [3.5, -7], [1.5, -4.5], [-8.5, -3], [-11.5, -4], [-12.5, -6]]);
    shape(ctx, outfit.coat, [[-11, -8.5], [-8, -11.5], [-2, -12.5], [3, -11],
      [2.5, -7], [-1, -5.5], [-8.5, -4], [-11, -5.5]]);
    strokePixels(ctx, outfit.coatLight, -10.5, -8, -5.5, -11.5, 0.5, 2);
    strokePixels(ctx, outfit.coatLight, -5.5, -11.5, 0, -11.5, 0.5, 2);
    if (outfit.quilted) {
      strokePixels(ctx, outfit.coatLight, -10, -7, -1, -9, 0.5, 2);
      strokePixels(ctx, outfit.coatLight, -8, -5.5, 0.5, -8, 0.5, 2);
    }

    window.RoratyRunnerFaces.draw(ctx, {
      id, outfit, x: 4, y: -17, blink: false, lantern, wind: 2 + flutter, slide: true
    });
    drawScarfCollar(ctx, outfit, -0.5, -8);
    drawSleeve(ctx, outfit, -3, -5.5, 4.5, -4.5, 11, -5.5, lantern);
    const light = { x: 15 + flutter * 0.5, y: -7.5 };
    if (lantern) drawLantern(ctx, light.x, light.y, time);
    return light;
  }

  function drawCharacter(ctx, { id, x, y, action = "idle", time = 0, scale = 1, opacity = 1, lantern = true }) {
    const character = Object.hasOwn(outfits, id) ? id : "blonde";
    const outfit = outfits[character];
    const left = Math.round(x);
    const baseline = Math.round(y);
    ctx.save();
    ctx.translate(left, baseline);
    ctx.scale(scale, scale);
    ctx.globalAlpha *= opacity;
    const light = action === "slide"
      ? drawSlide(ctx, character, outfit, time, lantern)
      : drawUpright(ctx, character, outfit, action, time, lantern);
    ctx.restore();
    return { x: left + light.x * scale, y: baseline + light.y * scale };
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
