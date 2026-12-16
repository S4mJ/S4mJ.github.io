(() => {
  const root = document.documentElement;
  const button = document.querySelector("#theme");
  const system = matchMedia("(prefers-color-scheme: dark)");
  function sync() {
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : system.matches;
    button.setAttribute("aria-pressed", String(dark));
    button.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
  sync();
  button.hidden = false;
  system.addEventListener("change", sync);
  button.addEventListener("click", () => {
    root.dataset.theme =
      button.getAttribute("aria-pressed") === "true" ? "light" : "dark";
    sync();
    try {
      localStorage.setItem("theme", root.dataset.theme);
    } catch {}
  });
})();
(() => {
  const search = document.querySelector("#search"),
    topic = document.querySelector("#topic");
  const filter = () => {
    const q = (search?.value || "").trim().toLowerCase(),
      t = topic?.value || "";
    let n = 0;
    document.querySelectorAll("[data-post]").forEach((el) => {
      el.hidden = !(
        el.textContent.toLowerCase().includes(q) &&
        (!t || el.dataset.tags.split("|").includes(t))
      );
      if (!el.hidden) n++;
    });
    const status = document.querySelector("#search-status");
    if (status) status.textContent = n + " article" + (n === 1 ? "" : "s");
  };
  search?.addEventListener("input", filter);
  topic?.addEventListener("change", filter);
  if (search) filter();
  document.querySelectorAll("article pre").forEach((pre) => {
    const b = document.createElement("button");
    b.className = "copy";
    b.type = "button";
    b.textContent = "Copy code";
    pre.before(b);
    b.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(
          pre.querySelector("code")?.textContent || pre.textContent,
        );
        b.textContent = "Copied";
      } catch (e) {
        b.textContent = "Copy unavailable";
      }
    });
  });
  const toc = document.querySelector("#toc");
  if (toc) {
    const hs = document.querySelectorAll(
      "article .article-body h2,article .article-body h3,article .article-body h4",
    );
    hs.forEach((h, i) => {
      if (!h.id) h.id = "section-" + i;
      const a = document.createElement("a");
      a.href = "#" + encodeURIComponent(h.id);
      a.textContent = h.textContent;
      a.className =
        h.tagName === "H4" ? "level4" : h.tagName === "H3" ? "level3" : "";
      toc.append(a);
    });
    toc.hidden = !hs.length;
  }
  document.querySelectorAll("article .article-body img").forEach((img) => {
    if (img.closest("a")) return;
    const zoom = () => {
      const d = document.createElement("dialog"),
        b = document.createElement("button"),
        i = document.createElement("img");
      b.textContent = "Close";
      b.onclick = () => d.close();
      i.src = img.currentSrc || img.src;
      i.alt = img.alt;
      d.append(b, i);
      document.body.append(d);
      d.addEventListener("close", () => {
        d.remove();
        img.focus();
      });
      d.showModal();
    };
    img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", "Enlarge " + (img.alt || "image"));
    img.addEventListener("click", zoom);
    img.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        zoom();
      }
    });
  });
})();
