/* videos.js — old video-editing showcase. The list lives in the Supabase "videos" table,
   so new rows show up here without editing the site. Videos load only after a click. */
(() => {
  const root = document.querySelector("[data-videos]");
  if (!root) return;
  const URL = "https://gngthfsnqsjynribsbsv.supabase.co";
  const KEY = "sb_publishable_pZSQzOHXAmMvZu9GidcdMw_eQvD-u1p";
  const grid = root.querySelector("[data-video-grid]");
  const tabs = root.querySelector("[data-video-tabs]");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  let all = [];
  if (grid) grid.innerHTML = Array.from({ length: 3 }, () => '<div class="sk-card" aria-hidden="true"><span class="sk-thumb"></span><span class="sk-line w70"></span><span class="sk-line w30"></span></div>').join("");

  const draw = (year) => {
    const rows = year === "all" ? all : all.filter((v) => String(v.year) === year);
    grid.innerHTML = rows.map((v) =>
      '<article class="video-card">' +
        '<button class="video-thumb" type="button" data-id="' + esc(v.youtube_id) + '" aria-label="Play: ' + esc(v.title) + '">' +
          '<img src="https://i.ytimg.com/vi/' + esc(v.youtube_id) + '/hqdefault.jpg" alt="" loading="lazy" decoding="async" width="480" height="360">' +
          '<span class="video-play" aria-hidden="true"></span>' +
        "</button>" +
        '<div class="video-meta"><h3>' + esc(v.title) + '</h3><p>Around ' + v.year + ' · <a href="https://youtu.be/' + esc(v.youtube_id) + '" target="_blank" rel="noopener noreferrer">Watch on YouTube</a></p></div>' +
      "</article>").join("");
  };

  grid.addEventListener("click", (e) => {
    const b = e.target.closest(".video-thumb");
    if (!b) return;
    const f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(b.dataset.id) + "?autoplay=1&rel=0";
    f.title = b.getAttribute("aria-label").replace("Play: ", "");
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.referrerPolicy = "strict-origin-when-cross-origin";
    b.replaceWith(f);
  });

  tabs.addEventListener("click", (e) => {
    const t = e.target.closest("button[data-year]");
    if (!t) return;
    tabs.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === t)));
    draw(t.dataset.year);
  });

  fetch(URL + "/rest/v1/videos?select=youtube_id,title,year,sort_order&order=year.desc,sort_order.asc", { headers: { apikey: KEY, Authorization: "Bearer " + KEY } })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((rows) => {
      all = rows;
      if (!rows.length) { grid.innerHTML = "<p>No videos to show yet.</p>"; return; }
      const years = [...new Set(rows.map((v) => v.year))];
      tabs.innerHTML = '<button type="button" data-year="all" aria-pressed="true">All (' + rows.length + ")</button>" +
        years.map((y) => '<button type="button" data-year="' + y + '" aria-pressed="false">' + y + "</button>").join("");
      draw("all");
    })
    .catch(() => { grid.innerHTML = "<p>The videos could not load right now. Please try again later.</p>"; });
})();
