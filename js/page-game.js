const stage = document.querySelector("#game-stage");
    const loadSelectedGame = () => {
      import("./games.js?v=3.0.2").catch((error) => console.error("Could not load the selected game.", error));
    };
    if (stage && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries, instance) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        instance.disconnect();
        requestAnimationFrame(loadSelectedGame);
      }, { rootMargin: "200px 0px" });
      observer.observe(stage);
    } else {
      requestAnimationFrame(loadSelectedGame);
    }
