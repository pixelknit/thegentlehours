// The Gentle Hours: small, gentle interactions

// Fade sections in as they scroll into view
(() => {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  items.forEach((el) => io.observe(el));
})();

// "Try it": wipe the dust off a plate
(() => {
  const stage = document.querySelector(".plate-stage");
  const canvas = document.getElementById("dust");
  const status = document.getElementById("tryStatus");
  const reset = document.getElementById("tryReset");
  if (!canvas) return;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const messages = [
    [0.0, "Still a little dusty…"],
    [0.3, "Oh, there's a pattern underneath."],
    [0.6, "Nearly there. Look at that blue."],
    [0.85, "There it is. Mended with gold, good as new. ✨"],
  ];
  let size = 0, dpr = 1, initial = 0, drawing = false, last = null, clean = false, checkPending = false;

  function paintDust() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    size = canvas.clientWidth;
    canvas.width = canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    const r = size / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(r, r, r * 0.93, 0, Math.PI * 2);
    ctx.clip();

    const g = ctx.createRadialGradient(r * 0.8, r * 0.7, r * 0.1, r, r, r);
    g.addColorStop(0, "#b9a487");
    g.addColorStop(1, "#8f7a5f");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // grime specks and smudges
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = `rgba(${Math.random() < 0.5 ? "70,52,36" : "220,205,180"},${Math.random() * 0.25})`;
      ctx.beginPath();
      ctx.arc(Math.random() * size, Math.random() * size, Math.random() * 3 + 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 14; i++) {
      const x = Math.random() * size, y = Math.random() * size, s = Math.random() * 60 + 30;
      const sg = ctx.createRadialGradient(x, y, 0, x, y, s);
      sg.addColorStop(0, "rgba(90,70,50,.25)");
      sg.addColorStop(1, "rgba(90,70,50,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(x - s, y - s, s * 2, s * 2);
    }
    ctx.restore();

    initial = countDust();
  }

  function countDust() {
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let n = 0;
    for (let i = 3; i < data.length; i += 4 * 9) if (data[i] > 60) n++;
    return n;
  }

  function wipe(from, to) {
    const brush = Math.max(18, size * 0.07);
    ctx.globalCompositeOperation = "destination-out";
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.max(1, Math.ceil(dist / (brush / 3)));
    for (let i = 0; i <= steps; i++) {
      const x = from.x + ((to.x - from.x) * i) / steps;
      const y = from.y + ((to.y - from.y) * i) / steps;
      const g = ctx.createRadialGradient(x, y, 0, x, y, brush);
      g.addColorStop(0, "rgba(0,0,0,.55)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, brush, 0, Math.PI * 2);
      ctx.fill();
    }
    scheduleCheck();
  }

  function scheduleCheck() {
    if (checkPending) return;
    checkPending = true;
    setTimeout(() => {
      checkPending = false;
      const progress = initial ? 1 - countDust() / initial : 0;
      let msg = messages[0][1];
      for (const [t, m] of messages) if (progress >= t) msg = m;
      if (status.textContent !== msg) status.textContent = msg;
      if (progress >= 0.85 && !clean) {
        clean = true;
        stage.classList.add("is-clean");
      }
    }, 200);
  }

  function point(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (clean) return;
    drawing = true;
    canvas.setPointerCapture(e.pointerId);
    last = point(e);
    wipe(last, last);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drawing) return;
    const p = point(e);
    wipe(last, p);
    last = p;
  });
  ["pointerup", "pointercancel", "pointerleave"].forEach((ev) =>
    canvas.addEventListener(ev, () => (drawing = false))
  );

  function restart() {
    clean = false;
    stage.classList.remove("is-clean");
    // restart the gold-seam animation next time
    stage.querySelectorAll(".plate-seams path").forEach((p) => {
      p.style.animation = "none";
      void p.getBoundingClientRect();
      p.style.animation = "";
    });
    status.textContent = messages[0][1];
    paintDust();
  }
  reset.addEventListener("click", restart);

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (Math.abs(canvas.clientWidth - size) > 2 && !clean) paintDust();
    }, 200);
  });

  paintDust();
})();

// Gallery lightbox: click any tile; arrow keys or swipe to browse, Esc to close
(() => {
  const dialog = document.getElementById("lightbox");
  const img = document.getElementById("lightboxImg");
  const caption = document.getElementById("lightboxCaption");
  const tiles = [...document.querySelectorAll(".gallery .tile[data-full]")];
  if (!dialog || !tiles.length || typeof dialog.showModal !== "function") return;
  let index = 0, opener = null;

  function show(i) {
    index = (i + tiles.length) % tiles.length;
    const thumb = tiles[index].querySelector("img");
    img.src = tiles[index].dataset.full;
    img.alt = thumb.alt;
    caption.textContent = thumb.alt;
  }

  tiles.forEach((tile, i) =>
    tile.addEventListener("click", () => {
      opener = tile;
      show(i);
      dialog.showModal();
    })
  );

  dialog.addEventListener("click", (e) => {
    const action = e.target.closest("[data-lb]")?.dataset.lb;
    if (action === "prev") show(index - 1);
    else if (action === "next") show(index + 1);
    else if (action === "close" || e.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
  dialog.addEventListener("close", () => opener?.focus());

  let startX = null;
  dialog.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
  dialog.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();

// Newsletter form. Front-end only for now; see README to connect a real service.
(() => {
  const form = document.getElementById("signup");
  const note = document.getElementById("formNote");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      note.textContent = "That email doesn't look quite right. Mind checking it?";
      return;
    }
    const endpoint = form.dataset.endpoint; // set data-endpoint="https://..." on the <form>
    if (!endpoint) {
      note.textContent = "Email updates are opening soon. Wishlisting is the best way to follow along for now.";
      return;
    }
    {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ email }),
        });
        if (!res.ok) throw new Error();
      } catch {
        note.textContent = "Something went wrong. Please try again in a moment.";
        return;
      }
    }
    form.reset();
    note.textContent = "Thank you. We'll write when there's something lovely to share. ☕";
  });
})();

// Placeholder links: avoid jumping to the top until real URLs are added
document.querySelectorAll('a[data-todo][href="#"]').forEach((a) =>
  a.addEventListener("click", (e) => e.preventDefault())
);

document.getElementById("year").textContent = new Date().getFullYear();
