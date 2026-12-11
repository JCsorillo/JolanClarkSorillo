export function initEntertainmentGames() {
  const memoryBest = {};
  const getBest = (key, fallback = 0) => {
    try {
      const stored = localStorage.getItem(key);
      if (stored === null) return fallback;
      const value = Number(stored);
      return Number.isFinite(value) ? value : fallback;
    } catch {
      return Number.isFinite(memoryBest[key]) ? memoryBest[key] : fallback;
    }
  };
  const setBest = (key, value) => {
    memoryBest[key] = value;
    try { localStorage.setItem(key, String(value)); } catch {}
  };
  const recordBest = (gameKey, value, panel, options = {}) => {
    if (!Number.isFinite(value)) return 0;
    const { mode = "max", label = "Personal best" } = options;
    const key = `jcs_best_${gameKey}`;
    const previous = getBest(key, mode === "min" ? Number.POSITIVE_INFINITY : 0);
    const next = mode === "total" ? previous + value : mode === "min" ? Math.min(previous, value) : Math.max(previous, value);
    setBest(key, next);
    let output = panel.querySelector("[data-personal-best-value]");
    let caption = panel.querySelector("[data-personal-best-label]");
    if (!output) {
      output = panel.querySelector("[data-bug-best], [data-math-best]");
      if (!output) {
        const badge = document.createElement("div");
        badge.className = "game-personal-best";
        badge.innerHTML = '<span data-personal-best-label></span><strong data-personal-best-value></strong>';
        const row = panel.querySelector(".game-status-row");
        (row || panel.querySelector("[data-game-content]")).append(badge);
        output = badge.querySelector("[data-personal-best-value]");
        caption = badge.querySelector("[data-personal-best-label]");
      }
    }
    if (caption) caption.textContent = label;
    output.textContent = Number.isFinite(next) ? String(next) : "—";
    return next;
  };
  const initBestDisplay = (panel, gameKey, label, mode = "max") => {
    if (panel.querySelector("[data-bug-best], [data-math-best]")) return;
    const stored = getBest(`jcs_best_${gameKey}`, mode === "min" ? Number.POSITIVE_INFINITY : 0);
    const badge = document.createElement("div");
    badge.className = "game-personal-best";
    badge.innerHTML = '<span data-personal-best-label></span><strong data-personal-best-value></strong>';
    badge.querySelector("[data-personal-best-label]").textContent = label;
    badge.querySelector("[data-personal-best-value]").textContent = Number.isFinite(stored) ? String(stored) : "—";
    const row = panel.querySelector(".game-status-row");
    (row || panel.querySelector("[data-game-content]")).append(badge);
  };

  const panels = [...document.querySelectorAll("[data-game-panel]")];
  const gameInfo = {
    bughop: ["Bug Hop", "Jump the bugs, dodge the 404s, and keep your run alive."],
    math: ["Quick Math", "Answer as many arithmetic questions as you can in 30 seconds."],
    riddle: ["Riddle Me This", "Solve a short collection of classic riddles."],
    typing: ["Typing Speed", "Type the sample exactly and track your pace and accuracy."],
    hangman: ["Hangman", "Guess the hidden word before the drawing is complete."],
    spelling: ["Word Unscramble", "Unscramble each set of letters to find the correct word."],
    words: ["Word Builder", "Build as many different words as you can before time runs out."],
    memory: ["Memory Match", "Find all six matching pairs in as few moves as you can."],
    wordmemory: ["Word Memory Flash", "Memorize the flashed word before it disappears, then type it from memory."],
    snake: ["Snake", "Eat the snacks, grow your snake, and avoid the edges and your tail."],
    tictactoe: ["Tic-Tac-Toe", "Line up three marks before the computer does."],
    whack: ["Whack-a-Bug", "Catch the bugs before the 30-second round ends."]
  };
  const rawParam = new URLSearchParams(window.location.search).get("game") || "";
  const requestedGame = rawParam.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
  const gameAlias = {
    bughop: "bughop", bug: "bughop", hop: "bughop",
    math: "math", quickmath: "math",
    riddle: "riddle",
    typing: "typing", typetest: "typing",
    hangman: "hangman",
    spelling: "spelling", spellingbee: "spelling", unscramble: "spelling",
    words: "words", wordbuilder: "words",
    memory: "memory", memorymatch: "memory",
    wordmemory: "wordmemory", flash: "wordmemory",
    snake: "snake",
    tictactoe: "tictactoe", ttt: "tictactoe",
    whack: "whack", whackabug: "whack"
  };
  const activeGame = gameAlias[requestedGame] || "bughop";
  const activePanel = panels.find((panel) => panel.dataset.gamePanel === activeGame);
  if (!activePanel || !gameInfo[activeGame]) return;
  panels.forEach((panel) => { panel.hidden = panel !== activePanel; });
  const bestLabels = {
    riddle: ["Best score", "max"], typing: ["Best WPM", "max"], hangman: ["Words solved", "total"],
    spelling: ["Best score", "max"], words: ["Best words", "max"], memory: ["Fewest moves", "min"],
    wordmemory: ["Best score", "max"], snake: ["Best score", "max"], tictactoe: ["Wins", "total"], whack: ["Best score", "max"]
  };
  if (bestLabels[activeGame]) initBestDisplay(activePanel, activeGame, ...bestLabels[activeGame]);
  document.querySelector("[data-game-title]").textContent = gameInfo[activeGame][0];
  document.querySelector("[data-game-description]").textContent = gameInfo[activeGame][1];
  document.title = `${gameInfo[activeGame][0]} | Entertainment | Jolan Clark A. Sorillo`;

  if (activeGame === "bughop") initBugHop();
  if (activeGame === "math") initQuickMath();
  if (activeGame === "riddle") initRiddle();
  if (activeGame === "typing") initTyping();
  if (activeGame === "hangman") initHangman();
  if (activeGame === "spelling") initSpelling();
  if (activeGame === "words") initWordBuilder();
  if (activeGame === "memory") initMemoryMatch();
  if (activeGame === "wordmemory") initWordMemory();
  if (activeGame === "snake") initSnake();
  if (activeGame === "tictactoe") initTicTacToe();
  if (activeGame === "whack") initWhackABug();

  function showResult(panel, won, detail, retry) {
    panel.querySelector(".game-result-overlay")?.remove();
    const overlay = document.createElement("div");
    overlay.className = "game-result-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "game-result-title");
    const heading = document.createElement("h2");
    heading.className = "game-result-title";
    heading.id = "game-result-title";
    heading.textContent = won ? "You Win!" : "Game Over";
    const message = document.createElement("p");
    message.className = "game-result-detail";
    message.textContent = detail;
    const button = document.createElement("button");
    button.className = "button";
    button.type = "button";
    button.textContent = "Play again";
    const back = document.createElement("a");
    back.className = "game-result-back";
    back.href = "entertainment.html#play";
    back.textContent = "Back to arcade";
    overlay.append(heading, message, button, back);
    panel.append(overlay);
    button.focus();
    button.addEventListener("click", () => {
      overlay.remove();
      retry();
    });
  }

  const startScreen = activePanel.querySelector("[data-play-screen]");
  const gameContent = activePanel.querySelector("[data-game-content]");
  const gameStart = activePanel.querySelector("[data-game-start]");
  gameStart.addEventListener("click", () => {
    startScreen.hidden = true;
    gameContent.inert = false;
    const starter = {
      bughop: "[data-bug-jump]",
      math: "[data-math-start]",
      typing: "[data-typing-start]",
      hangman: "[data-hangman-reset]",
      words: "[data-words-start]",
      memory: "[data-memory-reset]",
      wordmemory: "[data-wordmemory-start]",
      snake: "[data-snake-start]",
      tictactoe: "[data-ttt-reset]",
      whack: "[data-whack-start]"
    }[activeGame];
    if (starter) activePanel.querySelector(starter).click();
    else activePanel.querySelector("input")?.focus();
  });

  function initBugHop() {
    const canvas = document.querySelector("[data-bughop-canvas]");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const jumpButton = document.querySelector("[data-bug-jump]");
    const scoreLabel = document.querySelector("[data-bug-score]");
    const bestLabel = document.querySelector("[data-bug-best]");
    const live = document.querySelector("[data-bug-live]");
    const shell = document.querySelector('[data-game-panel="bughop"]');
    const gameContent = shell.querySelector("[data-game-content]");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ink = "#0a0a0b";
    let paper = "#fcfbfc";
    let muted = "#77777c";
    let raf = 0;
    let lastTime = 0;
    let accumulator = 0;
    let state = "idle";
    let elapsed = 0;
    let score = 0;
    let best = getBest("jcs_best_bughop");
    let lockUntil = 0;
    let visible = true;
    let obstacleDistance = 520;
    let groundOffset = 0;
    let clouds = [
      { x: 120, y: 42, speed: 12 },
      { x: 430, y: 30, speed: 8 }
    ];
    let obstacles = [];
    let player = { x: 72, y: 150, w: 28, h: 28, vy: 0, onGround: true };
    bestLabel.textContent = String(best);

    const readColors = () => {
      const style = getComputedStyle(canvas);
      ink = style.getPropertyValue("--ink").trim() || "#0a0a0b";
      paper = style.getPropertyValue("--paper").trim() || "#fcfbfc";
      muted = style.getPropertyValue("--muted").trim() || "#77777c";
    };
    readColors();
    new MutationObserver(readColors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round((rect.width * 220 / 720) * dpr);
      ctx.setTransform(canvas.width / 720, 0, 0, canvas.height / 220, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const reset = () => {
      state = "running";
      elapsed = 0;
      score = 0;
      obstacleDistance = 520;
      obstacles = [];
      player = { x: 72, y: 150, w: 28, h: 28, vy: 0, onGround: true };
      scoreLabel.textContent = "0";
      live.textContent = "Running.";
    };

    const jump = () => {
      if (performance.now() < lockUntil) return;
      if (state === "gameover" && shell.querySelector(".game-result-overlay")) return;
      if (state === "idle" || state === "gameover") {
        reset();
        startLoop();
        return;
      }
      if (player.onGround) {
        player.vy = -680;
        player.onGround = false;
      }
      startLoop();
    };

    const makeObstacle = () => {
      const kind = Math.floor(Math.random() * 3);
      const sizes = [{ w: 22, h: 26 }, { w: 34, h: 18 }, { w: 46, h: 32 }];
      const size = sizes[kind];
      obstacles.push({ x: 760, y: 178 - size.h, w: size.w, h: size.h, kind });
      if (Math.random() < 0.22) {
        obstacles.push({ x: 760 + size.w + 10, y: 178 - 22, w: 22, h: 22, kind: 0 });
      }
    };

    const update = (dt) => {
      if (state !== "running") return;
      elapsed += dt;
      const speed = 320 + Math.min(440, elapsed / 90 * 440);
      const jumpDuration = 2 * 680 / 1700;
      const jumpDistance = jumpDuration * speed;
      const minGap = jumpDistance * 1.3;
      player.vy += 1700 * dt;
      player.y += player.vy * dt;
      if (player.y >= 150) {
        player.y = 150;
        player.vy = 0;
        player.onGround = true;
      }

      groundOffset = (groundOffset + speed * dt) % 24;
      if (!reducedMotion) {
        clouds.forEach((cloud) => {
          cloud.x -= cloud.speed * dt;
          if (cloud.x < -60) cloud.x = 760;
        });
      }

      obstacleDistance -= speed * dt;
      if (obstacleDistance <= 0) {
        makeObstacle();
        obstacleDistance = Math.max(minGap, 500) + Math.random() * 220;
      }
      obstacles.forEach((obstacle) => { obstacle.x -= speed * dt; });
      obstacles = obstacles.filter((obstacle) => obstacle.x + obstacle.w > -10);

      score += dt * (10 + Math.min(20, elapsed / 90 * 20));
      const displayScore = Math.floor(score);
      scoreLabel.textContent = String(displayScore);

      const pad = 4;
      for (const obstacle of obstacles) {
        if (player.x + player.w - pad > obstacle.x &&
            player.x + pad < obstacle.x + obstacle.w &&
            player.y + player.h - pad > obstacle.y &&
            player.y + pad < obstacle.y + obstacle.h) {
          state = "gameover";
          lockUntil = performance.now() + 600;
          const finalScore = Math.floor(score);
          if (finalScore > best) {
            best = finalScore;
            setBest("jcs_best_bughop", best);
          }
          bestLabel.textContent = String(best);
          live.textContent = `Game over. Score ${finalScore}. Best ${best}. Press Space or tap to retry.`;
          showResult(shell, false, `Score ${finalScore}. Best ${best}.`, () => {
            lockUntil = 0;
            jump();
          });
          break;
        }
      }
    };

    const drawPixelText = (text, x, y, align = "left") => {
      ctx.save();
      ctx.fillStyle = muted;
      ctx.font = "bold 12px monospace";
      ctx.textAlign = align;
      ctx.fillText(text, x, y);
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, 720, 220);
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, 720, 220);
      ctx.fillStyle = muted;
      if (!reducedMotion) {
        clouds.forEach((cloud) => {
          ctx.fillRect(cloud.x, cloud.y, 38, 5);
          ctx.fillRect(cloud.x + 8, cloud.y - 5, 18, 5);
        });
      }
      ctx.fillStyle = ink;
      ctx.fillRect(0, 178, 720, 3);
      ctx.fillStyle = muted;
      for (let x = -24 + groundOffset * -1; x < 720; x += 24) ctx.fillRect(x, 192, 12, 3);

      ctx.fillStyle = ink;
      ctx.fillRect(player.x, player.y, player.w, player.h);
      ctx.fillStyle = paper;
      ctx.fillRect(player.x + 5, player.y + 6, 18, 12);
      ctx.fillStyle = ink;
      ctx.fillRect(player.x + 8, player.y + 9, 3, 3);
      ctx.fillRect(player.x + 17, player.y + 9, 3, 3);
      ctx.fillRect(player.x + 10, player.y + 18, 8, 2);

      obstacles.forEach((obstacle) => {
        ctx.fillStyle = ink;
        ctx.fillRect(obstacle.x, obstacle.y, obstacle.w, obstacle.h);
        ctx.fillStyle = paper;
        if (obstacle.kind === 2) {
          ctx.fillRect(obstacle.x + 6, obstacle.y + 7, 34, 7);
          ctx.fillStyle = ink;
          ctx.font = "bold 12px monospace";
          ctx.fillText("404", obstacle.x + 8, obstacle.y + 18);
        } else {
          ctx.fillRect(obstacle.x + 5, obstacle.y + 5, 5, 5);
          ctx.fillRect(obstacle.x + obstacle.w - 10, obstacle.y + 5, 5, 5);
        }
      });

      if (state === "idle") drawPixelText("PRESS SPACE OR TAP TO START", 360, 112, "center");
      if (state === "gameover") drawPixelText("PRESS SPACE OR TAP TO RETRY", 360, 112, "center");
    };

    const loop = (time) => {
      if (!visible || document.hidden || shell.hidden) {
        raf = 0;
        lastTime = 0;
        accumulator = 0;
        return;
      }
      if (!lastTime) lastTime = time;
      accumulator += Math.min(100, time - lastTime);
      lastTime = time;
      const fixed = 1 / 120;
      while (accumulator >= fixed * 1000) {
        update(fixed);
        accumulator -= fixed * 1000;
      }
      draw();
      if (state !== "running") {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (state !== "running") {
        draw();
        return;
      }
      if (!raf) {
        lastTime = 0;
        raf = requestAnimationFrame(loop);
      }
    };
    const stopLoop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      lastTime = 0;
      accumulator = 0;
    };

    jumpButton.addEventListener("click", jump);
    canvas.addEventListener("pointerdown", (event) => { event.preventDefault(); jump(); });
    window.addEventListener("keydown", (event) => {
      if (![" ", "ArrowUp", "w", "W"].includes(event.key)) return;
      if (shell.hidden || gameContent.inert) return;
      event.preventDefault();
      jump();
    });
    window.addEventListener("blur", stopLoop);
    window.addEventListener("focus", () => { if (visible && !document.hidden) startLoop(); });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else if (visible && !shell.hidden) startLoop();
    });

    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible && !document.hidden && !shell.hidden) startLoop();
      else stopLoop();
    }, { threshold: 0.15 });
    observer.observe(shell);
    draw();
  }

  function initQuickMath() {
    const panel = document.querySelector('[data-game-panel="math"]');
    if (!panel) return;
    const question = panel.querySelector("[data-math-question]");
    const choices = panel.querySelector("[data-math-choices]");
    const input = panel.querySelector("[data-math-input]");
    const form = panel.querySelector("[data-math-form]");
    const submit = form.querySelector("button");
    const startButton = panel.querySelector("[data-math-start]");
    const scoreLabel = panel.querySelector("[data-math-score]");
    const bestLabel = panel.querySelector("[data-math-best]");
    const timeLabel = panel.querySelector("[data-math-time]");
    const bar = panel.querySelector("[data-math-bar]");
    const live = panel.querySelector("[data-math-live]");
    let timer = 0;
    let remainingMs = 30000;
    let lastTimerAt = 0;
    let score = 0;
    let streak = 0;
    let correct = 0;
    let attempts = 0;
    let answer = 0;
    let active = false;
    let best = getBest("jcs_best_math");
    let visible = true;
    bestLabel.textContent = String(best);

    const stopTimer = () => {
      if (timer) {
        remainingMs = Math.max(0, remainingMs - (performance.now() - lastTimerAt));
        clearInterval(timer);
      }
      timer = 0;
      lastTimerAt = 0;
    };
    const startTimer = () => {
      if (active && visible && !document.hidden && !timer) {
        lastTimerAt = performance.now();
        timer = setInterval(tick, 100);
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopTimer();
      else startTimer();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) startTimer();
        else stopTimer();
      }, { threshold: 0.15 }).observe(panel);
    }

    const makeQuestion = () => {
      const elapsed = active ? 30 - remainingMs / 1000 : 0;
      const max = elapsed > 20 ? 20 : elapsed > 10 ? 12 : 9;
      const ops = elapsed > 15 ? ["+", "-", "x"] : ["+", "-", "x"];
      const op = ops[Math.floor(Math.random() * ops.length)];
      let a = Math.floor(Math.random() * max) + 1;
      let b = Math.floor(Math.random() * max) + 1;
      if (op === "-") { if (b > a) [a, b] = [b, a]; answer = a - b; }
      else if (op === "x") { a = Math.floor(Math.random() * Math.min(12, max)) + 1; b = Math.floor(Math.random() * 12) + 1; answer = a * b; }
      else answer = a + b;
      question.textContent = `${a} ${op} ${b} = ?`;
      const values = new Set([answer]);
      while (values.size < 4) {
        const offset = Math.floor(Math.random() * 9) - 4;
        const value = answer + (offset === 0 ? 5 : offset);
        if (value >= 0) values.add(value);
      }
      choices.replaceChildren(...[...values].sort(() => Math.random() - 0.5).map((value) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = String(value);
        button.addEventListener("click", () => submitAnswer(value));
        return button;
      }));
      input.value = "";
      input.focus();
    };

    const submitAnswer = (value) => {
      if (!active) return;
      attempts++;
      if (value === answer) {
        streak++;
        const bonus = Math.min(10, streak * 2);
        score += 10 + bonus;
        correct++;
        live.textContent = `Correct. +${10 + bonus} points.`;
      } else {
        streak = 0;
        live.textContent = `Incorrect. The answer was ${answer}.`;
      }
      scoreLabel.textContent = String(score);
      makeQuestion();
    };

    const finish = () => {
      active = false;
      clearInterval(timer);
      timer = 0;
      lastTimerAt = 0;
      remainingMs = 0;
      timeLabel.textContent = "0";
      bar.style.transform = "scaleX(0)";
      input.disabled = true;
      submit.disabled = true;
      [...choices.querySelectorAll("button")].forEach((button) => { button.disabled = true; });
      if (score > best) { best = score; setBest("jcs_best_math", best); }
      bestLabel.textContent = String(best);
      const accuracy = attempts ? Math.round(correct / attempts * 100) : 0;
      question.textContent = `Score ${score} · Accuracy ${accuracy}%`;
      live.textContent = `Round over. Score ${score}. Best ${best}. Accuracy ${accuracy} percent.`;
      startButton.hidden = false;
      startButton.textContent = "Play again";
      showResult(panel, false, `Score ${score}. Best ${best}. Accuracy ${accuracy}%.`, () => startButton.click());
    };

    const tick = () => {
      if (!active) return;
      if (!panel.closest("[data-game-panel]").hidden && !document.hidden) {
        const now = performance.now();
        remainingMs = Math.max(0, remainingMs - (now - lastTimerAt));
        lastTimerAt = now;
        const remaining = remainingMs;
        const seconds = Math.ceil(remaining / 1000);
        timeLabel.textContent = String(seconds);
        bar.style.transform = `scaleX(${remaining / 30000})`;
        if (remaining <= 0) finish();
      }
    };

    startButton.addEventListener("click", () => {
      score = 0;
      streak = 0;
      correct = 0;
      attempts = 0;
      active = true;
      remainingMs = 30000;
      scoreLabel.textContent = "0";
      timeLabel.textContent = "30";
      bar.style.transform = "scaleX(1)";
      input.disabled = false;
      submit.disabled = false;
      startButton.hidden = true;
      live.textContent = "Round started.";
      makeQuestion();
      startTimer();
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (input.value !== "") submitAnswer(Number(input.value));
    });
  }

  function initRiddle() {
    const panel = document.querySelector('[data-game-panel="riddle"]');
    if (!panel) return;
    const tiers = [
      { name: "Easy", items: [
        ["What has keys but opens no locks?", ["piano"]],
        ["What gets wetter as it dries?", ["towel"]],
        ["What has many teeth but cannot bite?", ["comb"]],
        ["What has a face and hands but no arms or legs?", ["clock", "watch"]],
        ["What goes up but never comes down?", ["age"]]
      ]},
      { name: "Medium", items: [
        ["I have cities but no houses, forests but no trees, and rivers but no water. What am I?", ["map", "a map"]],
        ["The more you take, the more you leave behind. What are they?", ["footsteps", "steps"]],
        ["What can travel around the world while staying in one corner?", ["stamp", "a stamp"]],
        ["What has one eye but cannot see?", ["needle", "a needle"]],
        ["What belongs to you but other people use it more than you do?", ["name", "your name"]]
      ]},
      { name: "Hard", items: [
        ["I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?", ["echo", "an echo"]],
        ["What disappears as soon as you say its name?", ["silence"]],
        ["A man looks at a photograph and says, 'Brothers and sisters I have none, but that man's father is my father's son.' Who is in the photo?", ["his son", "son"]],
        ["What can fill a room but takes up no space?", ["light"]],
        ["What has branches but no fruit, trunk, or leaves?", ["bank", "a bank"]]
      ]}
    ];
    let index = 0, lives = 3, score = 0, finished = false;
    const question = panel.querySelector("[data-riddle-question]");
    const form = panel.querySelector("[data-riddle-form]");
    const input = panel.querySelector("[data-riddle-input]");
    const live = panel.querySelector("[data-riddle-live]");
    const livesLabel = panel.querySelector("[data-riddle-lives]");
    const scoreLabel = panel.querySelector("[data-riddle-score]");
    const levelLabel = panel.querySelector("[data-riddle-level]");
    const currentTier = () => tiers[Math.min(2, Math.floor(score / 5))];
    const currentItem = () => currentTier().items[index % 5];
    const show = () => {
      levelLabel.textContent = currentTier().name;
      question.textContent = currentItem()[0];
      input.value = "";
      input.disabled = false;
      form.querySelector("button").disabled = false;
    };
    const restart = () => {
      index = 0; lives = 3; score = 0; finished = false;
      livesLabel.textContent = "3"; scoreLabel.textContent = "0 / 15";
      live.textContent = "Solve 5 easy, then 5 medium, then 5 hard riddles. You have three lives.";
      show();
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (finished) return;
      const accepted = currentItem()[1].map(value => value.toLowerCase());
      const value = input.value.trim().toLowerCase().replace(/^[.!?\s]+|[.!?\s]+$/g, "");
      if (accepted.includes(value)) {
        score++;
        scoreLabel.textContent = score+" / 15";
        if (score === 5 || score === 10) {
          live.textContent = "Level cleared! "+(score === 5 ? "Medium" : "Hard")+" mode unlocked.";
        } else if (score === 15) {
          finished = true; input.disabled = true; form.querySelector("button").disabled = true;
          recordBest("riddle", score, panel);
          live.textContent = "All difficulty levels completed!";
          showResult(panel, true, "You solved all 15 riddles: Easy, Medium, and Hard.", restart);
          return;
        } else live.textContent = "Correct! Keep going.";
        index = score % 5;
        show();
      } else {
        lives--; livesLabel.textContent = String(lives); input.value = "";
        if (lives === 0) {
          finished = true; input.disabled = true; form.querySelector("button").disabled = true;
          live.textContent = "Out of lives. The answer was "+currentItem()[1][0]+".";
          recordBest("riddle", score, panel);
          showResult(panel, false, "You solved "+score+" of 15 riddles.", restart);
        } else live.textContent = "Not quite. "+lives+" "+(lives === 1 ? "life" : "lives")+" left. Try another answer.";
      }
    });
    restart();
  }

  function initTyping() {
    const panel = document.querySelector('[data-game-panel="typing"]');
    if (!panel) return;
    const prompt = "Pixel blocks move quickly across a quiet screen.";
    const promptEl = panel.querySelector("[data-typing-prompt]");
    const input = panel.querySelector("[data-typing-input]");
    const start = panel.querySelector("[data-typing-start]");
    const wpm = panel.querySelector("[data-typing-wpm]");
    const accuracy = panel.querySelector("[data-typing-accuracy]");
    const live = panel.querySelector("[data-typing-live]");
    let activeTimeMs = 0;
    let lastTimerAt = 0;
    let timer = 0;
    let typingActive = false;
    let typingVisible = true;
    const stopTimer = () => {
      if (timer) {
        activeTimeMs += performance.now() - lastTimerAt;
        clearInterval(timer);
      }
      timer = 0;
      lastTimerAt = 0;
    };
    const updateTyping = () => {
      if (!typingActive || panel.hidden) return;
      const now = performance.now();
      activeTimeMs += now - lastTimerAt;
      lastTimerAt = now;
      const elapsed = activeTimeMs / 60000;
      const words = input.value.trim().split(/\s+/).filter(Boolean).length;
      wpm.textContent = elapsed > 0 ? String(Math.round(words / elapsed)) : "0";
      let matches = 0;
      [...input.value].forEach((char, index) => { if (char === prompt[index]) matches++; });
      accuracy.textContent = `${input.value.length ? Math.round(matches / input.value.length * 100) : 0}%`;
      if (input.value === prompt) {
        typingActive = false;
        stopTimer();
        input.disabled = true;
        live.textContent = `Complete. ${wpm.textContent} words per minute with ${accuracy.textContent} accuracy.`;
        recordBest("typing", Number(wpm.textContent), panel);
        start.textContent = "Try again";
        showResult(panel, true, `${wpm.textContent} words per minute with ${accuracy.textContent} accuracy.`, () => start.click());
      }
    };
    const startTimer = () => {
      if (typingActive && typingVisible && !document.hidden && !timer) {
        lastTimerAt = performance.now();
        timer = setInterval(updateTyping, 100);
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopTimer();
      else startTimer();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        typingVisible = entries[0].isIntersecting;
        if (typingVisible) startTimer();
        else stopTimer();
      }, { threshold: 0.15 }).observe(panel);
    }
    promptEl.textContent = prompt;
    start.addEventListener("click", () => {
      typingActive = true;
      input.disabled = false;
      input.value = "";
      activeTimeMs = 0;
      wpm.textContent = "0";
      accuracy.textContent = "0%";
      live.textContent = "Typing test started.";
      input.focus();
      stopTimer();
      startTimer();
    });
  }

  function initHangman() {
    const panel = document.querySelector('[data-game-panel="hangman"]');
    if (!panel) return;
    const tiers = [
      { name: "Easy", words: [
        ["sun", "The bright star at the center of our solar system."],
        ["book", "You read its pages to enjoy a story or learn."],
        ["fish", "An animal that lives underwater and has fins."],
        ["apple", "A common fruit that can be red or green."],
        ["chair", "A piece of furniture made for sitting."]
      ]},
      { name: "Medium", words: [
        ["laptop", "A portable computer with a built-in screen and keyboard."],
        ["network", "A group of connected computers or devices."],
        ["keyboard", "The input device with keys used for typing."],
        ["airport", "A place where passenger aircraft take off and land."],
        ["compass", "A tool that helps you find direction."]
      ]},
      { name: "Hard", words: [
        ["javascript", "A programming language used to make web pages interactive."],
        ["astronomy", "The scientific study of stars, planets, and space."],
        ["labyrinth", "A complicated maze with many paths."],
        ["chrysalis", "The protective case in which a butterfly develops."],
        ["silhouette", "The dark outline or shape of something against a lighter background."]
      ]}
    ];
    const wordEl = panel.querySelector("[data-hangman-word]");
    const clueEl = panel.querySelector("[data-hangman-clue]");
    const lettersEl = panel.querySelector("[data-hangman-letters]");
    const drawing = panel.querySelector("[data-hangman-drawing]");
    const missesEl = panel.querySelector("[data-hangman-misses]");
    const live = panel.querySelector("[data-hangman-live]");
    const reset = panel.querySelector("[data-hangman-reset]");
    const levelLabel = panel.querySelector("[data-hangman-level]");
    const progressLabel = panel.querySelector("[data-hangman-progress]");
    let word = "", guesses = [], wrong = 0, finished = false, solved = 0;
    const tier = () => tiers[Math.min(2, Math.floor(solved / 5))];
    const render = () => {
      wordEl.textContent = [...word].map(char => guesses.includes(char) ? char : "_").join(" ");
      drawing.querySelectorAll("[data-hangman-part]").forEach((part,index)=>part.classList.toggle("is-visible",index<wrong));
      drawing.classList.toggle("is-lost",wrong>=6);
      const missed = guesses.filter(letter=>!word.includes(letter)).map(letter=>letter.toUpperCase());
      missesEl.textContent = "Misses: "+wrong+" / 6"+(missed.length ? " · "+missed.join(", ") : "");
      [...lettersEl.querySelectorAll("button")].forEach(button=>{
        const letter=button.dataset.letter, guessed=guesses.includes(letter);
        button.disabled=guessed||finished; button.setAttribute("aria-pressed",String(guessed));
        button.classList.toggle("is-hit",guessed&&word.includes(letter));
        button.classList.toggle("is-miss",guessed&&!word.includes(letter));
      });
      if (!finished && [...word].every(char=>guesses.includes(char))) {
        finished=true; solved++; progressLabel.textContent=solved+" / 15";
        recordBest("hangman",solved,panel,{mode:"total",label:"Words solved"});
        if (solved===15) {
          live.textContent="All difficulty levels completed!";
          showResult(panel,true,"You solved 15 words across Easy, Medium, and Hard.",restart);
        } else {
          live.textContent=solved===5?"Easy cleared! Medium mode unlocked.":solved===10?"Medium cleared! Hard mode unlocked.":"Correct! Next word: "+tier().name+" mode.";
          showResult(panel,true,"The word was "+word+".",newWord);
        }
      } else if (!finished && wrong>=6) {
        finished=true; live.textContent="Game over. The word was "+word+".";
        showResult(panel,false,"The word was "+word+".",newWord);
      }
    };
    const newWord = () => {
      const entry=tiers[Math.min(2,Math.floor(solved/5))].words[solved%5];
      [word,clueEl.textContent]=entry;
      levelLabel.textContent=tier().name;
      progressLabel.textContent=solved+" / 15";
      guesses=[]; wrong=0; finished=false; drawing.classList.remove("is-lost");
      live.textContent="Guess the word. "+tier().name+" mode.";
      lettersEl.replaceChildren(..."abcdefghijklmnopqrstuvwxyz".split("").map(letter=>{
        const button=document.createElement("button"); button.type="button"; button.dataset.letter=letter; button.textContent=letter.toUpperCase();
        button.addEventListener("click",()=>{if(finished||guesses.includes(letter))return;guesses.push(letter);if(!word.includes(letter))wrong++;render();});
        return button;
      }));
      render();
    };
    const restart=()=>{solved=0;progressLabel.textContent="0 / 15";newWord();};
    reset.addEventListener("click",newWord);
    window.addEventListener("keydown",event=>{
      if(panel.hidden||panel.querySelector("[data-game-content]").inert||finished||!/^[a-z]$/i.test(event.key))return;
      lettersEl.querySelector('[data-letter="'+event.key.toLowerCase()+'"]')?.click();
    });
    newWord();
  }

  function initSpelling() {
    const panel = document.querySelector('[data-game-panel="spelling"]');
    if (!panel) return;
    const tiers = [
      { name: "Easy", words: [
        ["garden", "A place where flowers, plants, or vegetables are grown."],
        ["planet", "A large celestial body that orbits a star."],
        ["castle", "A large fortified building often associated with royalty."],
        ["camera", "A device used to take photographs."],
        ["orange", "A round citrus fruit."]
      ]},
      { name: "Medium", words: [
        ["journey", "The act of travelling from one place to another."],
        ["mystery", "Something that is difficult or impossible to explain."],
        ["gravity", "The force that pulls objects toward one another."],
        ["whisper", "To speak very softly."],
        ["courage", "The ability to face fear or difficulty."]
      ]},
      { name: "Hard", words: [
        ["algorithm", "A step-by-step procedure for solving a problem."],
        ["architecture", "The art or practice of designing buildings or systems."],
        ["conscience", "An inner sense of right and wrong."],
        ["perseverance", "Steady effort despite difficulty or delay."],
        ["extraordinary", "Very unusual or remarkable."]
      ]}
    ];
    let word = "", lives = 3, score = 0, finished = false;
    const letters = panel.querySelector("[data-spelling-letters]");
    const clue = panel.querySelector("[data-spelling-clue]");
    const form = panel.querySelector("[data-spelling-form]");
    const input = panel.querySelector("[data-spelling-input]");
    const live = panel.querySelector("[data-spelling-live]");
    const livesLabel = panel.querySelector("[data-spelling-lives]");
    const scoreLabel = panel.querySelector("[data-spelling-score]");
    const levelLabel = panel.querySelector("[data-spelling-level]");
    const tier = () => tiers[Math.min(2, Math.floor(score / 5))];
    const next = () => {
      const entry = tier().words[score % 5];
      [word, clue.textContent] = entry;
      levelLabel.textContent = tier().name;
      letters.textContent = [...word].sort(() => Math.random() - 0.5).join(" ");
      input.value = ""; input.disabled = false; form.querySelector("button").disabled = false;
    };
    const restart = () => {
      lives = 3; score = 0; finished = false;
      livesLabel.textContent = "3"; scoreLabel.textContent = "0 / 15";
      live.textContent = "Solve 5 easy, then 5 medium, then 5 hard words. You have three lives.";
      next();
    };
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (finished) return;
      if (input.value.trim().toLowerCase() === word) {
        score++; scoreLabel.textContent = score+" / 15";
        if (score === 15) {
          finished = true; input.disabled = true; form.querySelector("button").disabled = true;
          recordBest("spelling", score, panel);
          live.textContent = "All difficulty levels completed!";
          showResult(panel, true, "You unscrambled all 15 words.", restart);
          return;
        }
        live.textContent = score === 5 ? "Easy mode cleared! Medium mode unlocked." : score === 10 ? "Medium mode cleared! Hard mode unlocked." : "Correct! Here is the next word.";
        next();
      } else {
        lives--; livesLabel.textContent = String(lives); input.value = "";
        if (lives === 0) {
          finished = true; input.disabled = true; form.querySelector("button").disabled = true;
          live.textContent = "Out of lives. The word was "+word+".";
          recordBest("spelling", score, panel);
          showResult(panel, false, "You solved "+score+" of 15 words.", restart);
        } else live.textContent = "Not quite. "+lives+" "+(lives === 1 ? "life" : "lives")+" left.";
      }
    });
    restart();
  }

  function initWordBuilder() {
    const panel = document.querySelector('[data-game-panel="words"]');
    if (!panel) return;
    const lettersEl = panel.querySelector("[data-words-letters]");
    const form = panel.querySelector("[data-words-form]");
    const input = panel.querySelector("[data-words-input]");
    const start = panel.querySelector("[data-words-start]");
    const timeLabel = panel.querySelector("[data-words-time]");
    const countLabel = panel.querySelector("[data-words-count]");
    const live = panel.querySelector("[data-words-live]");
    const wordSets = {
      planet: ["planet", "plane", "plant", "panel", "plate", "petal", "leapt", "pleat", "ant", "tan", "pan", "nap", "tap", "pat", "pen", "net", "ten", "pet", "let", "tea", "eat", "ate", "pal", "lap", "pale", "leap", "lane", "lean", "teal", "tale", "late", "peat"],
      garden: ["garden", "danger", "ranged", "range", "anger", "grade", "grand", "aged", "dare", "dear", "read", "earn", "near", "gear", "rage", "rang", "den", "end", "red", "ran", "rag", "age", "ear", "are", "and", "nag", "drag", "darn"],
      castle: ["castle", "cleats", "least", "stale", "steal", "slate", "scale", "tales", "cleat", "case", "sale", "seal", "east", "seat", "last", "late", "tale", "teal", "cat", "act", "tea", "eat", "sat", "set", "let", "ale"],
      orange: ["orange", "groan", "organ", "range", "anger", "gear", "earn", "near", "gone", "one", "ore", "age", "rag", "ran", "nag", "are", "era", "ear", "roe", "nor", "go"],
      stream: ["stream", "master", "tamers", "teams", "steam", "tears", "rates", "stare", "smear", "smart", "mates", "meat", "team", "tear", "rate", "seat", "same", "tame", "mast", "star", "art", "ram", "sea", "eat", "tea"]
    };
    let letters = "";
    let used = new Set();
    let active = false;
    let remainingMs = 60000;
    let lastTimerAt = 0;
    let timer = 0;
    let visible = true;
    const stopTimer = () => {
      if (timer) {
        remainingMs = Math.max(0, remainingMs - (performance.now() - lastTimerAt));
        clearInterval(timer);
      }
      timer = 0;
      lastTimerAt = 0;
    };
    const startTimer = () => {
      if (active && visible && !document.hidden && !timer) {
        lastTimerAt = performance.now();
        timer = setInterval(updateTime, 100);
      }
    };
    const updateTime = () => {
      if (!active) return;
      const now = performance.now();
      remainingMs = Math.max(0, remainingMs - (now - lastTimerAt));
      lastTimerAt = now;
      const remaining = remainingMs;
      timeLabel.textContent = String(Math.max(0, Math.ceil(remaining / 1000)));
      if (remaining <= 0) {
        active = false;
        stopTimer();
        input.disabled = true;
        start.hidden = false;
        start.textContent = "Play again";
        live.textContent = `Time. You built ${used.size} words.`;
        recordBest("words", used.size, panel);
        showResult(panel, used.size > 0, `You built ${used.size} words.`, startRound);
      }
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopTimer();
      else startTimer();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) startTimer();
        else stopTimer();
      }, { threshold: 0.15 }).observe(panel);
    }
    const startRound = () => {
      const set = Object.keys(wordSets)[Math.floor(Math.random() * Object.keys(wordSets).length)];
      letters = set;
      lettersEl.textContent = `Letters: ${letters.toUpperCase().split("").join(" ")}`;
      used = new Set();
      active = true;
      remainingMs = 60000;
      timeLabel.textContent = "60";
      countLabel.textContent = "0";
      input.disabled = false;
      input.value = "";
      start.hidden = true;
      live.textContent = "Round started.";
      input.focus();
      stopTimer();
      startTimer();
    };
    start.addEventListener("click", startRound);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!active) return;
      const word = input.value.trim().toLowerCase();
      const valid = word.length >= 3 && wordSets[letters].includes(word) && !used.has(word);
      if (valid) {
        used.add(word);
        countLabel.textContent = String(used.size);
        live.textContent = "Valid word.";
      } else live.textContent = "Use at least 3 letters, each available letter once, without repeats.";
      input.value = "";
    });
  }

  function initMemoryMatch() {
    const panel = document.querySelector('[data-game-panel="memory"]');
    if (!panel) return;
    const board = panel.querySelector("[data-memory-board]");
    const pairsLabel = panel.querySelector("[data-memory-pairs]");
    const movesLabel = panel.querySelector("[data-memory-moves]");
    const live = panel.querySelector("[data-memory-live]");
    const reset = panel.querySelector("[data-memory-reset]");
    const symbols = ["◆", "●", "▲", "★", "■", "✦"];
    let cards = [];
    let flipped = [];
    let matched = new Set();
    let moves = 0;
    let locked = false;
    let round = 0;
    let mismatchTimer = 0;

    const startRound = () => {
      round += 1;
      if (mismatchTimer) window.clearTimeout(mismatchTimer);
      mismatchTimer = 0;
      cards = [...symbols, ...symbols];
      for (let i = cards.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
      flipped = [];
      matched = new Set();
      moves = 0;
      locked = false;
      pairsLabel.textContent = "0 / 6";
      movesLabel.textContent = "0";
      live.textContent = "Choose two cards to find a matching pair.";
      board.replaceChildren(...cards.map((_, index) => {
        const card = document.createElement("button");
        card.className = "memory-card";
        card.type = "button";
        card.dataset.memoryIndex = String(index);
        card.textContent = "?";
        card.setAttribute("aria-label", `Card ${index + 1}, hidden`);
        card.setAttribute("aria-pressed", "false");
        return card;
      }));
    };

    board.addEventListener("click", (event) => {
      const card = event.target.closest("button[data-memory-index]");
      if (!card || locked || card.disabled) return;
      const index = Number(card.dataset.memoryIndex);
      if (flipped.includes(index)) return;
      card.textContent = cards[index];
      card.setAttribute("aria-label", `Card ${index + 1}: ${cards[index]}`);
      card.setAttribute("aria-pressed", "true");
      flipped.push(index);
      if (flipped.length < 2) return;

      moves += 1;
      movesLabel.textContent = String(moves);
      const [first, second] = flipped;
      if (cards[first] === cards[second]) {
        [first, second].forEach((matchedIndex) => {
          matched.add(matchedIndex);
          const matchedCard = board.querySelector(`[data-memory-index="${matchedIndex}"]`);
          matchedCard.disabled = true;
          matchedCard.classList.add("is-matched");
          matchedCard.setAttribute("aria-label", `Card ${matchedIndex + 1}: ${cards[matchedIndex]}, matched`);
        });
        pairsLabel.textContent = `${matched.size / 2} / 6`;
        flipped = [];
        if (matched.size === cards.length) {
          live.textContent = `All pairs found in ${moves} moves.`;
          recordBest("memory", moves, panel, { mode: "min", label: "Fewest moves" });
          showResult(panel, true, `All six pairs found in ${moves} moves.`, startRound);
        }
        else live.textContent = `Match found. ${matched.size / 2} of 6 pairs found.`;
        return;
      }

      locked = true;
      live.textContent = "No match. The cards will turn back over.";
      const currentRound = round;
      mismatchTimer = window.setTimeout(() => {
        if (currentRound !== round) return;
        [first, second].forEach((mismatchIndex) => {
          const mismatchCard = board.querySelector(`[data-memory-index="${mismatchIndex}"]`);
          mismatchCard.textContent = "?";
          mismatchCard.setAttribute("aria-label", `Card ${mismatchIndex + 1}, hidden`);
          mismatchCard.setAttribute("aria-pressed", "false");
        });
        flipped = [];
        locked = false;
        mismatchTimer = 0;
        live.textContent = "Choose two cards to find a matching pair.";
      }, 750);
    });

    reset.addEventListener("click", startRound);
    startRound();
  }

  function initSnake() {
    const panel = document.querySelector('[data-game-panel="snake"]');
    if (!panel) return;
    const canvas = panel.querySelector("[data-snake-canvas]");
    const context = canvas.getContext("2d");
    const scoreLabel = panel.querySelector("[data-snake-score]");
    const live = panel.querySelector("[data-snake-live]");
    const startButton = panel.querySelector("[data-snake-start]");
    const size = 18;
    let snake = [];
    let food = { x: 10, y: 8 };
    let direction = { x: 1, y: 0 };
    let nextDirection = { x: 1, y: 0 };
    let score = 0;
    let timer = 0;
    let active = false;
    let visible = true;
    let touchStart = null;

    const directions = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
    };
    const changeDirection = (chosen) => {
      if (!active || !chosen) return;
      if (chosen.x !== -direction.x || chosen.y !== -direction.y) nextDirection = chosen;
    };
    const stopLoop = () => {
      if (timer) window.clearInterval(timer);
      timer = 0;
    };
    const startLoop = () => {
      if (active && visible && !document.hidden && !timer) timer = window.setInterval(step, 140);
    };

    const draw = () => {
      const ink = getComputedStyle(document.body).color || "#161616";
      const paper = getComputedStyle(canvas).backgroundColor || "#f5f5f5";
      context.fillStyle = paper;
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = ink;
      snake.forEach((segment, index) => {
        context.fillRect(segment.x * size + 1, segment.y * size + 1, size - 2, size - 2);
        if (index === 0) {
          context.fillStyle = paper;
          context.fillRect(segment.x * size + 5, segment.y * size + 5, 3, 3);
          context.fillRect(segment.x * size + 11, segment.y * size + 5, 3, 3);
          context.fillStyle = ink;
        }
      });
      context.fillRect(food.x * size + 4, food.y * size + 4, size - 8, size - 8);
    };

    const placeFood = () => {
      const freeCells = [];
      for (let y = 0; y < size; y += 1) {
        for (let x = 0; x < size; x += 1) {
          if (!snake.some((segment) => segment.x === x && segment.y === y)) freeCells.push({ x, y });
        }
      }
      if (!freeCells.length) {
        active = false;
        stopLoop();
        live.textContent = "Board cleared. You filled every square!";
        recordBest("snake", score, panel);
        showResult(panel, true, `Perfect game. Score ${score}.`, startRound);
        return;
      }
      food = freeCells[Math.floor(Math.random() * freeCells.length)];
    };

    const finish = () => {
      active = false;
      window.clearInterval(timer);
      timer = 0;
      live.textContent = `Game over. Score ${score}.`;
      recordBest("snake", score, panel);
      showResult(panel, false, `Score ${score}.`, startRound);
    };

    const step = () => {
      direction = nextDirection;
      const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
      const eating = head.x === food.x && head.y === food.y;
      if (head.x < 0 || head.x >= size || head.y < 0 || head.y >= size ||
          snake.slice(0, eating ? undefined : -1).some((segment) => segment.x === head.x && segment.y === head.y)) {
        finish();
        return;
      }
      snake.unshift(head);
      if (eating) {
        score += 1;
        scoreLabel.textContent = String(score);
        placeFood();
      } else {
        snake.pop();
      }
      draw();
    };

    const startRound = () => {
      window.clearInterval(timer);
      snake = [{ x: 5, y: 8 }, { x: 4, y: 8 }, { x: 3, y: 8 }];
      direction = { x: 1, y: 0 };
      nextDirection = { x: 1, y: 0 };
      score = 0;
      scoreLabel.textContent = "0";
      active = true;
      live.textContent = "Use arrow keys, WASD, the on-screen pad, or swipe on the board.";
      placeFood();
      draw();
      startLoop();
    };

    window.addEventListener("keydown", (event) => {
      if (!active || panel.hidden || panel.querySelector("[data-game-content]").inert) return;
      const key = event.key.toLowerCase();
      const keys = {
        arrowup: "up", w: "up",
        arrowdown: "down", s: "down",
        arrowleft: "left", a: "left",
        arrowright: "right", d: "right",
      };
      const directionName = keys[key];
      if (!directionName) return;
      event.preventDefault();
      changeDirection(directions[directionName]);
    });

    panel.querySelectorAll("[data-snake-direction]").forEach((button) => {
      button.addEventListener("click", () => changeDirection(directions[button.dataset.snakeDirection]));
    });
    canvas.addEventListener("pointerdown", (event) => {
      touchStart = { x: event.clientX, y: event.clientY };
    });
    canvas.addEventListener("pointerup", (event) => {
      if (!touchStart) return;
      const dx = event.clientX - touchStart.x;
      const dy = event.clientY - touchStart.y;
      touchStart = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      changeDirection(Math.abs(dx) > Math.abs(dy)
        ? (dx > 0 ? directions.right : directions.left)
        : (dy > 0 ? directions.down : directions.up));
    });
    canvas.addEventListener("pointercancel", () => { touchStart = null; });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopLoop();
      else startLoop();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) startLoop();
        else stopLoop();
      }, { threshold: 0.15 }).observe(panel);
    }

    startButton.addEventListener("click", startRound);
    draw();
  }

  function initTicTacToe() {
    const panel = document.querySelector('[data-game-panel="tictactoe"]');
    if (!panel) return;
    const board = panel.querySelector("[data-ttt-board]");
    const live = panel.querySelector("[data-ttt-live]");
    const reset = panel.querySelector("[data-ttt-reset]");
    const lines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
    let cells = [];
    let finished = false;

    const winner = (mark) => lines.some((line) => line.every((index) => cells[index] === mark));
    const render = () => {
      board.replaceChildren(...cells.map((mark, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = mark;
        button.disabled = Boolean(mark) || finished;
        button.setAttribute("aria-label", `Square ${index + 1}${mark ? `, ${mark}` : ", empty"}`);
        return button;
      }));
    };

    const end = (won, message) => {
      finished = true;
      live.textContent = message;
      if (won) recordBest("tictactoe", 1, panel, { mode: "total", label: "Wins" });
      render();
      showResult(panel, won, message, startRound);
    };

    const chooseComputerMove = () => {
      const open = cells.map((value, index) => value ? -1 : index).filter((index) => index >= 0);
      for (const mark of ["O", "X"]) {
        for (const index of open) {
          cells[index] = mark;
          const canWin = winner(mark);
          cells[index] = "";
          if (canWin) return index;
        }
      }
      if (open.includes(4)) return 4;
      const corners = open.filter((index) => [0, 2, 6, 8].includes(index));
      const choices = corners.length ? corners : open;
      return choices[Math.floor(Math.random() * choices.length)];
    };

    const startRound = () => {
      cells = Array(9).fill("");
      finished = false;
      live.textContent = "Your move.";
      render();
    };

    board.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button || finished) return;
      const index = [...board.children].indexOf(button);
      if (index < 0 || cells[index]) return;
      cells[index] = "X";
      if (winner("X")) return end(true, "You lined up three Xs.");
      if (cells.every(Boolean)) return end(false, "The board is full. It is a draw.");
      cells[chooseComputerMove()] = "O";
      if (winner("O")) return end(false, "The computer lined up three Os.");
      if (cells.every(Boolean)) return end(false, "The board is full. It is a draw.");
      live.textContent = "Your move.";
      render();
    });
    reset.addEventListener("click", startRound);
    startRound();
  }

  function initWhackABug() {
    const panel = document.querySelector('[data-game-panel="whack"]');
    if (!panel) return;
    const board = panel.querySelector("[data-whack-board]");
    const scoreLabel = panel.querySelector("[data-whack-score]");
    const timeLabel = panel.querySelector("[data-whack-time]");
    const live = panel.querySelector("[data-whack-live]");
    const start = panel.querySelector("[data-whack-start]");
    let buttons = [];
    let score = 0;
    let remaining = 30;
    let active = false;
    let timer = 0;
    let bugTimer = 0;
    let bugIndex = -1;
    let visible = true;

    const showBug = () => {
      buttons.forEach((button, index) => {
        button.classList.toggle("is-bug", index === bugIndex);
        button.setAttribute("aria-label", index === bugIndex ? `Bug target ${index + 1}, bug visible` : `Bug target ${index + 1}, empty`);
      });
    };
    const stopTimers = () => {
      window.clearInterval(timer);
      window.clearTimeout(bugTimer);
      timer = 0;
      bugTimer = 0;
    };
    const scheduleBug = () => {
      window.clearTimeout(bugTimer);
      if (!active || !visible || document.hidden) return;
      const delay = Math.max(260, 720 - score * 35);
      bugTimer = window.setTimeout(() => {
        if (!active) return;
        bugIndex = Math.floor(Math.random() * buttons.length);
        showBug();
        scheduleBug();
      }, delay);
    };
    const startTimers = () => {
      if (!active || !visible || document.hidden || timer) return;
      scheduleBug();
      timer = window.setInterval(() => {
        remaining -= 1;
        timeLabel.textContent = String(remaining);
        if (remaining <= 0) finish();
      }, 1000);
    };
    const finish = () => {
      active = false;
      stopTimers();
      bugIndex = -1;
      showBug();
      const won = score >= 10;
      live.textContent = `Round over. Score ${score}.`;
      recordBest("whack", score, panel);
      showResult(panel, won, `You caught ${score} bugs.`, startRound);
    };
    const startRound = () => {
      stopTimers();
      score = 0;
      remaining = 30;
      active = true;
      scoreLabel.textContent = "0";
      timeLabel.textContent = "30";
      live.textContent = "Catch ten bugs to win. Targets speed up as you score.";
      bugIndex = Math.floor(Math.random() * buttons.length);
      showBug();
      startTimers();
    };
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopTimers();
      else startTimers();
    });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        visible = entries[0].isIntersecting;
        if (visible) startTimers();
        else stopTimers();
      }, { threshold: 0.15 }).observe(panel);
    }

    buttons = Array.from({ length: 9 }, (_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", `Bug target ${index + 1}`);
      button.addEventListener("click", () => {
        if (!active || index !== bugIndex) return;
        score += 1;
        scoreLabel.textContent = String(score);
        bugIndex = Math.floor(Math.random() * buttons.length);
        showBug();
        scheduleBug();
        if (score >= 10) finish();
      });
      return button;
    });
    board.replaceChildren(...buttons);
    start.addEventListener("click", startRound);
  }

  function initWordMemory() {
    const panel = document.querySelector('[data-game-panel="wordmemory"]');
    if (!panel) return;
    const wordList = [
      "DEVELOPER", "NETWORK", "KEYBOARD", "WORKSTATION", "BROADBAND",
      "JAVASCRIPT", "HARDWARE", "SERVERS", "MONITORING", "SOLUTIONS",
      "KNOWLEDGE", "INNOVATION", "ANALYTICS", "CREATIVITY", "OPTIMIZATION"
    ];
    let activeWord = "";
    let score = 0;
    let timerId = 0;
    let finished = false;

    const flashEl = panel.querySelector("[data-wordmemory-flash]");
    const form = panel.querySelector("[data-wordmemory-form]");
    const input = panel.querySelector("[data-wordmemory-input]");
    const live = panel.querySelector("[data-wordmemory-live]");
    const scoreEl = panel.querySelector("[data-wordmemory-score]");
    const startBtn = panel.querySelector("[data-wordmemory-start]");
    const submit = form.querySelector("button");

    const startRound = () => {
      window.clearTimeout(timerId);
      if (finished) {
        score = 0;
        scoreEl.textContent = "0";
      }
      finished = false;
      activeWord = wordList[Math.floor(Math.random() * wordList.length)];
      input.value = "";
      input.disabled = true;
      submit.disabled = true;
      live.textContent = "Remember the word!";
      flashEl.textContent = activeWord;
      flashEl.classList.remove("is-hidden");
      timerId = window.setTimeout(() => {
        flashEl.textContent = "•••";
        flashEl.classList.add("is-hidden");
        input.disabled = false;
        submit.disabled = false;
        input.focus();
        live.textContent = "Type the word from memory.";
      }, 2500);
    };

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (finished || input.disabled) return;
      const userGuess = input.value.trim().toUpperCase();
      input.disabled = true;
      submit.disabled = true;
      if (userGuess === activeWord) {
        score += 1;
        scoreEl.textContent = String(score);
        if (score === 5) {
          finished = true;
          live.textContent = "Five words remembered.";
          recordBest("wordmemory", score, panel);
          flashEl.textContent = activeWord;
          flashEl.classList.remove("is-hidden");
          showResult(panel, true, "You remembered five words.", startRound);
          return;
        }
        live.textContent = "Correct. Get ready for the next word.";
        timerId = window.setTimeout(startRound, 650);
      } else {
        finished = true;
        live.textContent = `Game over. The word was "${activeWord}".`;
        recordBest("wordmemory", score, panel);
        flashEl.textContent = activeWord;
        flashEl.classList.remove("is-hidden");
        showResult(panel, false, `The word was "${activeWord}". Score ${score}.`, startRound);
      }
    });

    startBtn.addEventListener("click", () => {
      score = 0;
      scoreEl.textContent = "0";
      startRound();
    });
  }
}

initEntertainmentGames();
