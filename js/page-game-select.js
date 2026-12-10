const gamePanels = [...document.querySelectorAll("[data-game-panel]")];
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
      snake: "snake", tictactoe: "tictactoe", ttt: "tictactoe",
      whack: "whack", whackabug: "whack"
    };
    const activeGame = gameAlias[requestedGame] || "bughop";
    const selectedGamePanel = gamePanels.find((panel) => panel.dataset.gamePanel === activeGame) || gamePanels[0];
    gamePanels.forEach((panel) => { panel.hidden = panel !== selectedGamePanel; });
    const selectedGameTitle = selectedGamePanel.querySelector("[data-play-screen] h2").textContent.trim();
    const selectedGameDescription = selectedGamePanel.querySelector("[data-play-screen] p").textContent.trim();
    document.querySelector("[data-game-title]").textContent = selectedGameTitle;
    document.querySelector("[data-game-description]").textContent = selectedGameDescription;
    document.title = `${selectedGameTitle} | Entertainment | Jolan Clark A. Sorillo`;
