const loadWhenNear = (selector, loader) => {
      const target = document.querySelector(selector);
      if (!target) return;
      const observer = new IntersectionObserver((entries, instance) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        instance.disconnect();
        requestAnimationFrame(() => loader());
      }, { rootMargin: "250px 0px" });
      observer.observe(target);
    };
    loadWhenNear("#playlists", () => import("./music.js?v=3.1.1"));
