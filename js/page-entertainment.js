const music = document.querySelector("#music");
    if (music) {
      const observer = new IntersectionObserver((entries, instance) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        instance.disconnect();
        requestAnimationFrame(() => import("./music.js?v=3.1.1"));
      }, { rootMargin: "300px 0px" });
      observer.observe(music);
    }
