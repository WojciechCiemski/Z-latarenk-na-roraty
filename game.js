(() => {
  "use strict";

  const scenery = window.RoratyScenery;
  const sprites = window.RoratySprites;
  const portraits = window.RoratyPortraits;
  const { characters } = sprites;
  const audio = window.RoratyAudio;
  const { ground, start, checkpoint, finish, levels } = window.RoratyTracks;
  const get = (id) => document.getElementById(id);
  const game = get("game");
  const scene = get("scene");
  const context = scene.getContext("2d", { alpha: false });
  const width = 480;
  const height = 270;
  context.scale(scene.width / width, scene.height / height);
  context.imageSmoothingEnabled = false;
  const shadow = document.createElement("canvas");
  shadow.width = width;
  shadow.height = height;
  const shadowContext = shadow.getContext("2d");
  const layout = game.querySelector(".layout");
  const header = game.querySelector(".topbar");
  const selection = get("selection");
  const startButton = get("start");
  const pauseButton = get("pause");
  const muteButton = get("mute");
  const soundStatus = get("sound-status");
  const previousCharacter = get("previous-character");
  const nextCharacter = get("next-character");
  const characterName = get("character-name");
  const characterPosition = get("character-position");
  const preview = get("character-preview");
  const previewContext = preview.getContext("2d");
  previewContext.imageSmoothingEnabled = false;
  const hud = get("hud");
  const lightPanel = get("light-panel");
  const meter = get("light-meter");
  const lightFill = get("light-fill");
  const stageLabel = get("stage-label");
  const touch = get("touch-controls");
  const prompt = get("prompt");
  const dialog = get("dialog");
  const dialogTitle = get("dialog-title");
  const dialogText = get("dialog-text");
  const dialogContinue = get("dialog-continue");
  const dialogMenu = get("dialog-menu");
  const orientation = get("orientation");
  const portrait = matchMedia("(any-pointer: coarse) and (orientation: portrait)");

  const SPEED = 96;
  const JUMP_SPEED = 236;
  const GRAVITY = 570;
  const SLIDE_TIME = 0.76;
  const LIGHT_SECONDS = 20;
  const MATCH_LIGHT = 0.3;
  const HIT_LIGHT = 0.18;
  const STEP = 1 / 120;
  const FINALE_SECONDS = 6;

  let phase = "menu";
  let selectedIndex = 0;
  let muted = false;
  let run;
  let animationTime = 0;
  let finaleTime = 0;
  let menuPreviewTime = -1;
  let lastFrame;
  let accumulator = 0;
  let lightPercent = -1;
  let dirty = true;
  scene.tabIndex = -1;

  function chooseCharacter(direction) {
    selectedIndex = (selectedIndex + direction + characters.length) % characters.length;
    characterName.textContent = characters[selectedIndex].label;
    characterPosition.textContent = `${selectedIndex + 1} / ${characters.length}`;
    draw();
  }

  function loadSection(level, reachedCheckpoint = false) {
    run = {
      level,
      reachedCheckpoint,
      x: reachedCheckpoint ? checkpoint : start,
      y: ground,
      velocityY: 0,
      slide: 0,
      stumble: 0,
      action: null,
      actionSince: animationTime,
      light: 1,
      checkpointTime: 0,
      gathered: new Set(),
      hit: new Set(),
      effects: []
    };
    lightPercent = -1;
    stageLabel.textContent = `${level + 1} / ${levels.length} · ${levels[level].title}`;
    refreshMeter();
    setPhase("running");
  }

  function refreshMeter() {
    const rounded = Math.round(run.light * 100);
    if (rounded === lightPercent) return;
    lightPercent = rounded;
    lightFill.style.transform = `scaleX(${rounded / 100})`;
    meter.setAttribute("aria-valuenow", rounded);
    lightPanel.dataset.low = String(rounded <= 25);
  }

  function setPrompt(message) {
    if (prompt.textContent === message) return;
    prompt.textContent = message;
    prompt.hidden = message === "";
  }

  function setPhase(next) {
    phase = next;
    game.dataset.phase = next;
    accumulator = 0;
    dirty = true;

    const running = next === "running";
    const menu = next === "menu";
    selection.hidden = !menu;
    hud.hidden = menu || next === "finale" || next === "won";
    touch.hidden = !running;
    pauseButton.hidden = !running;
    setPrompt("");

    const messages = {
      paused: ["Pauza", "Latarenka będzie świecić dalej, kiedy wrócisz do biegu.", "Wznów"],
      out: [
        "Latarenka zgasła",
        run?.reachedCheckpoint ? "Wrócisz do latarni w połowie poziomu." : "Wrócisz na początek tego poziomu.",
        "Spróbuj ponownie"
      ],
      between: ["Odcinek ukończony!", "Latarenka jest gotowa na dalszą drogę.", "Dalej"],
      won: ["Na roratach!", "W kościele czeka już światło innych latarenek.", "Zagraj jeszcze raz"]
    };
    const message = messages[next];
    dialog.hidden = !message;
    if (message) {
      [dialogTitle.textContent, dialogText.textContent, dialogContinue.textContent] = message;
      dialogMenu.hidden = next !== "paused";
      if (!portrait.matches && !document.hidden) dialogContinue.focus({ preventScroll: true });
    } else if (running) {
      scene.focus({ preventScroll: true });
    } else if (menu) {
      startButton.focus({ preventScroll: true });
    }

    if (menu) audio.stop();
    else if (next === "paused") audio.pause();
    if (running && !document.hidden && !portrait.matches) audio.resume();
  }

  function act(action) {
    if (phase !== "running" || portrait.matches || document.hidden) return;
    const onGround = run.y === ground;
    if (!onGround || run.slide > 0) return;
    if (action === "jump") {
      run.velocityY = -JUMP_SPEED;
      run.y -= 0.01;
    } else {
      run.slide = SLIDE_TIME;
    }
  }

  function characterAction() {
    if (run.slide > 0) return "slide";
    if (run.y < ground) return "jump";
    if (run.stumble > 0) return "stumble";
    return phase === "out" ? "idle" : "run";
  }

  function boxForRunner() {
    const upright = run.slide <= 0;
    return {
      left: run.x - 7,
      right: run.x + (upright ? 8 : 13),
      top: run.y - (upright ? 32 : 17),
      bottom: run.y - 2
    };
  }

  function overlaps(runner, obstacle) {
    return runner.right > obstacle.x && runner.left < obstacle.x + obstacle.width
      && runner.bottom > obstacle.y && runner.top < obstacle.y + obstacle.height;
  }

  function updateRun(step) {
    const level = levels[run.level];
    run.x += SPEED * step;
    run.light = Math.max(0, run.light - step / LIGHT_SECONDS);
    run.stumble = Math.max(0, run.stumble - step);
    run.checkpointTime = Math.max(0, run.checkpointTime - step);
    if (run.y < ground) {
      run.y += run.velocityY * step;
      run.velocityY += GRAVITY * step;
      if (run.y >= ground) {
        run.y = ground;
        run.velocityY = 0;
      }
    }
    if (run.slide > 0) {
      run.slide = Math.max(0, run.slide - step);
      if (run.slide === 0 && level.obstacles.some((obstacle) =>
        obstacle.y < 160 && overlaps(boxForRunner(), obstacle)
      )) {
        run.slide = step;
      }
    }

    const runner = boxForRunner();
    for (const obstacle of level.obstacles) {
      if (!overlaps(runner, obstacle) || run.hit.has(obstacle)) continue;
      run.hit.add(obstacle);
      run.light = Math.max(0, run.light - HIT_LIGHT);
      run.stumble = 0.33;
      run.effects.push({ x: run.x + 10, y: run.y - 13, age: 0, color: "#ffc28a" });
      audio.play("hit");
    }
    for (const match of level.matches) {
      const reachable = Math.abs(run.x - match.x) <= 17
        && match.y >= runner.top - 8 && match.y <= runner.bottom + 5;
      if (!reachable || run.gathered.has(match)) continue;
      run.gathered.add(match);
      run.light = Math.min(1, run.light + MATCH_LIGHT);
      run.effects.push({ x: match.x, y: match.y, age: 0, color: "#fff2ac" });
      audio.play("match");
    }
    for (const effect of run.effects) effect.age += step;
    run.effects = run.effects.filter((effect) => effect.age < 0.47);

    if (!run.reachedCheckpoint && run.x >= checkpoint) {
      run.reachedCheckpoint = true;
      run.light = 1;
      run.checkpointTime = 2.15;
      audio.play("checkpoint");
    }
    refreshMeter();

    if (run.light <= 0) {
      audio.play("out");
      setPhase("out");
      return;
    }
    if (run.x >= finish) {
      run.x = finish;
      if (run.level < levels.length - 1) {
        audio.play("level");
        setPhase("between");
      } else {
        finaleTime = 0;
        audio.enterChurch();
        setPhase("finale");
      }
      return;
    }

    if (run.checkpointTime > 0) {
      setPrompt("Punkt kontrolny · latarenka znów świeci jasno");
    } else if (run.level === 0 && run.x < level.obstacles[0].x + 40) {
      setPrompt("Zaspa przed Tobą! Skocz nad nią.");
    } else if (run.level === 0 && run.x < level.matches[0].x + 24) {
      setPrompt("Zbierz zapałkę po drodze.");
    } else if (run.level === 0 && run.x < level.obstacles[1].x + 40) {
      setPrompt("Niska gałąź! Prześlizgnij się pod nią.");
    } else {
      setPrompt("");
    }
  }

  function illuminate(x, y, light) {
    const radius = 30 + light * 81;
    const beam = shadowContext.createRadialGradient(x, y, 4, x, y, radius);
    beam.addColorStop(0, "#000");
    beam.addColorStop(0.35, "#000e");
    beam.addColorStop(1, "#0000");
    shadowContext.clearRect(0, 0, width, height);
    shadowContext.fillStyle = `rgba(12, 21, 44, ${0.54 - light * 0.26})`;
    shadowContext.fillRect(0, 0, width, height);
    if (light > 0) {
      shadowContext.globalCompositeOperation = "destination-out";
      shadowContext.fillStyle = beam;
      shadowContext.fillRect(0, 0, width, height);
      shadowContext.globalCompositeOperation = "source-over";
    }
    context.drawImage(shadow, 0, 0);

    if (light > 0) {
      const amber = context.createRadialGradient(x, y, 0, x, y, radius * 0.72);
      amber.addColorStop(0, `rgba(255, 207, 114, ${0.18 + light * 0.16})`);
      amber.addColorStop(0.44, `rgba(255, 161, 88, ${light * 0.13})`);
      amber.addColorStop(1, "#ff994400");
      context.fillStyle = amber;
      context.fillRect(Math.floor(x - radius), Math.floor(y - radius), Math.ceil(radius * 2), Math.ceil(radius * 2));
    }
  }

  function drawCheckpoint(x, time) {
    if (x < -20 || x > width + 20) return;
    const glow = context.createRadialGradient(x, 168, 1, x, 168, 29);
    glow.addColorStop(0, "#ffba76a0");
    glow.addColorStop(1, "#ffba7600");
    context.fillStyle = glow;
    context.fillRect(x - 29, 139, 58, 60);
    context.fillStyle = "#263247";
    context.fillRect(x - 2, 170, 4, 38);
    context.fillRect(x - 5, 202, 10, 5);
    context.fillRect(x - 8, 159, 16, 5);
    context.fillRect(x - 7, 173, 14, 4);
    context.fillStyle = "#a2675c";
    context.fillRect(x, 176, 2, 26);
    context.fillStyle = "#cf875b";
    context.fillRect(x - 6, 164, 12, 9);
    context.fillStyle = Math.sin(time * 9) > 0.2 ? "#fff0a7" : "#ffd78d";
    context.fillRect(x - 3, 165, 6, 7);
    context.fillStyle = "#c3dbd9";
    context.fillRect(x - 6, 158, 11, 2);
  }

  function drawEffects(cameraX) {
    for (const { x, y, age, color } of run.effects) {
      context.fillStyle = color;
      context.globalAlpha = 1 - age / 0.47;
      for (let index = 0; index < 7; index += 1) {
        const px = x - cameraX + Math.sin(index * 2.5) * (4 + age * 32);
        const py = y - age * (15 + index * 6);
        context.fillRect(Math.round(px), Math.round(py), index % 3 === 0 ? 2 : 1, 2);
      }
    }
    context.globalAlpha = 1;
  }

  function drawKickedSnow(x, y, action, time) {
    if (y !== ground || (action !== "run" && action !== "slide")) return;
    const slide = action === "slide";
    const age = (time * (slide ? 9 : 19 / 6)) % 1;
    const spread = age * (slide ? 24 : 16);
    context.globalAlpha = (1 - age) * (slide ? 0.6 : 0.4);
    context.fillStyle = "#d1e4eb";
    context.fillRect(Math.round(x - 9 - spread), ground - Math.round(2 + age * 5), 1.5, 1);
    context.fillRect(Math.round(x - 7 - spread * 0.72), ground - Math.round(1 + age * 3), 1, 0.5);
    if (slide) context.fillRect(Math.round(x - 13 - spread * 0.6), ground - Math.round(3 + age * 7), 1, 1);
    context.globalAlpha = 1;
  }

  function drawLanternReflection({ x, y }, light) {
    const strength = light * Math.max(0, 1 - (ground - y) / 58);
    if (strength <= 0) return;
    const radius = 16 + light * 12;
    const reflection = context.createRadialGradient(x, ground, 2, x, ground, radius);
    reflection.addColorStop(0, `rgba(255, 203, 130, ${strength * 0.42})`);
    reflection.addColorStop(1, "#ffc37f00");
    context.fillStyle = reflection;
    context.fillRect(Math.floor(x - radius), ground, Math.ceil(radius * 2), 5);
  }

  function drawTrail() {
    const cameraX = Math.max(0, Math.round(run.x - 121));
    const heroX = Math.round(run.x - cameraX);
    const heroY = Math.round(run.y);
    const level = levels[run.level];
    const action = characterAction();
    if (run.action !== action) {
      run.action = action;
      run.actionSince = animationTime;
    }
    scenery.draw(context, { level: run.level, cameraX, time: animationTime, finishX: finish });
    drawCheckpoint(checkpoint - cameraX, animationTime);
    const visibleObstacles = [];
    for (const obstacle of level.obstacles) {
      const x = obstacle.x - cameraX;
      if (x < -80 || x > width + 70) continue;
      const screenObstacle = { ...obstacle, x, level: run.level };
      visibleObstacles.push(screenObstacle);
      sprites.drawObstacle(context, screenObstacle);
    }
    const actionTime = animationTime - run.actionSince;
    drawKickedSnow(heroX, heroY, action, actionTime);
    const lantern = sprites.drawCharacter(context, {
      id: characters[selectedIndex].id, x: heroX, y: heroY,
      action, time: actionTime, lantern: run.light > 0
    });
    illuminate(lantern.x, lantern.y, run.light);
    drawLanternReflection(lantern, run.light);

    for (const obstacle of visibleObstacles) {
      sprites.drawObstacleContour(context, obstacle);
    }

    for (const match of level.matches) {
      const x = match.x - cameraX;
      if (x < -24 || x > width + 24 || run.gathered.has(match)) continue;
      sprites.drawMatch(context, { x, y: match.y, time: animationTime });
    }
    drawEffects(cameraX);
  }

  function drawMenu() {
    const cameraX = 162;
    const id = characters[selectedIndex].id;
    scenery.draw(context, { level: 0, cameraX, time: animationTime, finishX: finish });
    const lantern = sprites.drawCharacter(context, { id, x: 126, y: ground, action: "idle", time: animationTime });
    illuminate(lantern.x, lantern.y, 1);
    drawLanternReflection(lantern, 1);
    sprites.drawMatch(context, { x: 297, y: ground - 18, time: animationTime });
    menuPreviewTime = animationTime;
    portraits.draw(previewContext, { id, time: animationTime });
  }

  function drawFinale() {
    scenery.drawChurchInterior(context, { time: animationTime });
    const congregation = [
      ["curls", 64, 191], ["fringe", 110, 186], ["blonde", 314, 185], ["ginger", 358, 194], ["fringe", 409, 190]
    ];
    for (const [id, x, y] of congregation) {
      const glow = context.createRadialGradient(x + 11, y - 11, 0, x + 11, y - 11, 27);
      glow.addColorStop(0, "#ffbf6568");
      glow.addColorStop(1, "#ffbf6500");
      context.fillStyle = glow;
      context.fillRect(x - 16, y - 39, 54, 54);
      sprites.drawCharacter(context, { id, x, y, action: "idle", time: animationTime + x, scale: 0.72 });
    }
    const heroX = Math.round(120 + Math.min(3.2, finaleTime) * 32);
    sprites.drawCharacter(context, {
      id: characters[selectedIndex].id, x: heroX, y: ground,
      action: finaleTime < 3.2 ? "enter" : "idle", time: animationTime
    });
    if (finaleTime < 0.65) {
      context.fillStyle = `rgba(14, 19, 34, ${1 - finaleTime / 0.65})`;
      context.fillRect(0, 0, width, height);
    }
  }

  function draw() {
    if (phase === "menu") drawMenu();
    else if (phase === "finale" || phase === "won") drawFinale();
    else drawTrail();
    dirty = false;
  }

  function frame(timestamp) {
    const elapsed = Math.min(0.1, (timestamp - (lastFrame ?? timestamp)) / 1000);
    lastFrame = timestamp;
    if (!document.hidden && !portrait.matches) {
      if (phase === "running") {
        accumulator += elapsed;
        while (accumulator >= STEP && phase === "running") {
          accumulator -= STEP;
          animationTime += STEP;
          updateRun(STEP);
        }
        dirty = true;
      } else if (phase === "finale") {
        finaleTime += elapsed;
        animationTime += elapsed;
        if (finaleTime >= FINALE_SECONDS) {
          audio.play("win");
          setPhase("won");
        }
        dirty = true;
      } else if (phase === "menu") {
        animationTime += elapsed;
        if (animationTime - menuPreviewTime >= 1 / 20) dirty = true;
      }
      if (dirty) draw();
    }
    requestAnimationFrame(frame);
  }

  function updateEnvironment() {
    const portraitTablet = portrait.matches;
    orientation.hidden = !portraitTablet;
    layout.inert = portraitTablet;
    header.inert = portraitTablet;
    if (portraitTablet || document.hidden) {
      if (phase === "running") setPhase("paused");
      audio.pause();
    } else if (phase === "paused") {
      dialogContinue.focus({ preventScroll: true });
    } else if (phase !== "menu") {
      audio.resume();
    }
    dirty = true;
  }

  startButton.addEventListener("click", () => {
    audio.start();
    loadSection(0);
  });
  previousCharacter.addEventListener("click", () => chooseCharacter(-1));
  nextCharacter.addEventListener("click", () => chooseCharacter(1));
  pauseButton.addEventListener("click", () => setPhase("paused"));
  muteButton.addEventListener("click", () => {
    muted = !muted;
    audio.setMuted(muted);
    muteButton.setAttribute("aria-pressed", String(muted));
    soundStatus.textContent = muted ? "wył." : "wł.";
  });
  dialogContinue.addEventListener("click", () => {
    if (phase === "paused") setPhase("running");
    else if (phase === "out") loadSection(run.level, run.reachedCheckpoint);
    else if (phase === "between") loadSection(run.level + 1);
    else if (phase === "won") setPhase("menu");
  });
  dialogMenu.addEventListener("click", () => setPhase("menu"));

  for (const button of touch.querySelectorAll("button")) {
    button.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      act(button.dataset.action);
    });
    button.addEventListener("click", (event) => {
      if (event.detail === 0) act(button.dataset.action);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (portrait.matches) return;
    if (event.key === "Escape" && phase === "running") {
      setPhase("paused");
      return;
    }
    if (event.key === "Tab" && !dialog.hidden) {
      const buttons = dialogMenu.hidden ? [dialogContinue] : [dialogContinue, dialogMenu];
      const current = buttons.indexOf(document.activeElement);
      const next = event.shiftKey ? (current + buttons.length - 1) % buttons.length : (current + 1) % buttons.length;
      event.preventDefault();
      buttons[next].focus();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.code;
    if (phase === "menu" && (key === "ArrowLeft" || key === "ArrowRight")) {
      event.preventDefault();
      if (!event.repeat) chooseCharacter(key === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (phase !== "running") return;
    if (key === "Space" && event.target instanceof HTMLButtonElement) return;
    if (key === "Space" || key === "ArrowUp" || key === "ArrowDown") {
      event.preventDefault();
      if (!event.repeat) act(key === "ArrowDown" ? "slide" : "jump");
    }
  });

  portrait.addEventListener("change", updateEnvironment);
  document.addEventListener("visibilitychange", updateEnvironment);
  chooseCharacter(0);
  updateEnvironment();
  requestAnimationFrame(frame);
})();
