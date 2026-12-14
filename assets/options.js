(function () {
  if (window.__layoutOptions) return;
  window.__layoutOptions = true;

  var KEY = "layoutOptionV2";
  var GRID_KEY = "layoutOptionGrid";
  var OPTIONS = [
    ["current", "Current"],
    ["project", "New layout"],
  ];
  var PROJECTS = [
    {
      href: "swim-instructor-app.html",
      name: "Life Leisure",
      ds: "From design to production with AI.",
      img: "assets/ll-card-neutral.jpg",
      pos: "30% 50%",
      cover: "assets/ll-cover-ipad-v2.jpg",
      coverSmall: "assets/ll-cover-ipad.jpg",
      coverPos: "50% 50%",
    },
    {
      href: "brp-app.html",
      name: "BRP Systems × Twiik",
      ds: "Bringing two products together.",
      img: "assets/brp-card-duo.jpg",
      pos: "50% 50%",
      cover: "assets/brp-cover-phones.jpg",
      coverPos: "50% 50%",
    },
    {
      href: "actic-app.html",
      name: "Actic",
      ds: "A new member experience.",
      img: "assets/actic-card-trio.jpg",
      pos: "50% 50%",
      cover: "assets/actic-cover-screens2.jpg",
      coverPos: "50% 50%",
    },
    {
      href: "workout-logging.html",
      name: "Go Active",
      ds: "Bringing consistency to logging.",
      img: "ga-card-screens.webp",
      pos: "50% 0%",
      cover: "assets/ga-cover-wide.jpg",
      coverSmall: "ga-card-screens.webp",
      coverPos: "50% 0%",
    },
    {
      href: "design-system.html",
      name: "BRP Systems",
      ds: "Building a design system from code.",
      img: "assets/ds-card-pages.jpg",
      pos: "50% 50%",
    },
  ];
  var root = document.documentElement;

  function read(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch (e) {
      return fallback;
    }
  }
  function write(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {}
  }

  var fromUrl = new URLSearchParams(location.search).get("layout");
  var current = "project";
  if (current !== "current") current = "project";

  function fitCover() {
    var fig = document.querySelector(".lo-cover");
    if (!fig) return;
    fig.style.height = "";
    if (!root.hasAttribute("data-layout") || window.innerWidth <= 900) return;
    var facts = document.querySelector('.s-hero > div[style*="display: grid"]');
    var top = fig.getBoundingClientRect().top + window.scrollY;
    var factsSpace = facts
      ? facts.getBoundingClientRect().bottom -
        fig.getBoundingClientRect().bottom
      : 0;
    var room = window.innerHeight - top - factsSpace - 48;
    var h = Math.max(240, Math.min(393, window.innerWidth / 3, room));
    fig.style.height = Math.round(h) + "px";
  }
  window.addEventListener("resize", fitCover);
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(fitCover);


  function alignCaptions() {
    var caps = [];
    document.querySelectorAll("section.s-v figure > figcaption").forEach(function (c) {
      var media = c.previousElementSibling;
      if (media) caps.push([c, media]);
    });
    document.querySelectorAll("section.s-v > .ipad + *").forEach(function (c) {
      caps.push([c, c.previousElementSibling]);
    });
    caps.forEach(function (pair) {
      var c = pair[0], media = pair[1];
      ["margin-left", "margin-right", "width", "max-width", "box-sizing"].forEach(function (k) {
        c.style.removeProperty(k);
      });
      if (!root.hasAttribute("data-layout") || c.closest(".split-fig")) return;
      var m = media.getBoundingClientRect();
      if (!m.width) return;
      var parent = c.parentElement.getBoundingClientRect();
      var pad = parseFloat(getComputedStyle(c.parentElement).paddingLeft) || 0;
      c.style.setProperty("box-sizing", "border-box", "important");
      c.style.setProperty("margin-left", Math.round(m.left - parent.left - pad) + "px", "important");
      c.style.setProperty("margin-right", "0", "important");
      c.style.setProperty("width", Math.round(m.width) + "px", "important");
      c.style.setProperty("max-width", "none", "important");
    });
  }
  window.addEventListener("resize", alignCaptions);

  function page() {
    var file = (location.pathname.split("/").pop() || "").replace(/\.html$/, "") + ".html";
    for (var i = 0; i < PROJECTS.length; i++)
      if (PROJECTS[i].href === file) return i;
    return -1;
  }

  function cover() {
    var hero = document.querySelector(".s-hero");
    if (!hero || hero.querySelector(".lo-cover")) return;
    var i = page();
    if (i < 0) return;
    var p = PROJECTS[i];
    var fig = document.createElement("figure");
    fig.className = "lo-cover";
    var img = document.createElement("img");
    img.src = (p.coverSmall && window.matchMedia("(max-width: 900px)").matches) ? p.coverSmall : (p.cover || p.img);
    img.alt = "";
    img.style.objectPosition = p.coverPos || p.pos;
    fig.appendChild(img);
    var facts = hero.querySelector(':scope > div[style*="display: grid"]');
    hero.insertBefore(fig, facts || null);
  }

  function more() {
    var next = document.querySelector("a.next");
    if (!next || next.parentElement.querySelector(".lo-more")) return;
    var i = page();
    if (i < 0) return;
    var wrap = document.createElement("div");
    wrap.className = "lo-more";
    var h = document.createElement("h2");
    h.textContent = "Other projects";
    var grid = document.createElement("div");
    grid.className = "lo-more-grid";
    for (var k = 1; k <= 3; k++) {
      var p = PROJECTS[(i + k) % PROJECTS.length];
      var a = document.createElement("a");
      a.href = p.href;
      a.innerHTML =
        '<div class="lo-more-media"><img alt="" loading="lazy"></div>' +
        '<div><div class="lo-more-nm"></div><div class="lo-more-ds"></div></div>';
      a.querySelector("img").src = p.img;
      a.querySelector("img").style.objectPosition = p.pos;
      a.querySelector(".lo-more-nm").textContent = p.name;
      a.querySelector(".lo-more-ds").textContent = p.ds;
      grid.appendChild(a);
    }
    wrap.appendChild(h);
    wrap.appendChild(grid);
    next.parentElement.appendChild(wrap);
  }

  function apply(value) {
    current = value;
    write(KEY, value);
    if (value === "current") root.removeAttribute("data-layout");
    else root.setAttribute("data-layout", value);
    fitCover();
    alignCaptions();
    document.querySelectorAll(".lo-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.value === value));
    });
  }


  var INLINE = /^(A|EM|STRONG|B|I|SPAN|BR|SMALL|SUP|SUB|CODE|MARK|U|S)$/;
  var editing = false;
  var dirty = false;
  var snapshot = [];
  var tracked = null;
  var editable = [];

  function blocks(doc) {
    var out = [];
    var picked = new Set();
    doc.querySelectorAll("section *").forEach(function (el) {
      if (/^(SCRIPT|STYLE|SVG|IMG|VIDEO|IFRAME|SOURCE|INPUT|BUTTON)$/i.test(el.tagName)) return;
      if (el.closest("svg, .lo-cover, .lo-more, .lo-switch, .lo-grid-overlay")) return;
      for (var i = 0; i < el.children.length; i++)
        if (!INLINE.test(el.children[i].tagName)) return;
      for (var a = el.parentElement; a; a = a.parentElement)
        if (picked.has(a)) return;
      picked.add(el);
      out.push(el);
    });
    return out;
  }

  function norm(t) {
    return t.replace(/\s+/g, " ").trim();
  }

  function status(text, isError) {
    var el = document.querySelector(".lo-status");
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("is-error", !!isError);
  }

  function setDirty(value) {
    dirty = value;
    var save = document.querySelector(".lo-save");
    if (save) save.hidden = !value;
    if (value) status("Unsaved changes");
  }

  function setEditing(value) {
    editing = value;
    root.classList.toggle("lo-editing", value);
    var btn = document.querySelector(".lo-edit-btn");
    if (btn) btn.setAttribute("aria-pressed", String(value));
    if (!tracked) {
      tracked = blocks(document);
      snapshot = tracked.map(function (el) { return el.innerHTML; });
      editable = tracked.filter(function (el) { return el.textContent.trim(); });
    }
    editable.forEach(function (el) {
      if (value) el.setAttribute("contenteditable", "true");
      else el.removeAttribute("contenteditable");
    });
    if (value) status(dirty ? "Unsaved changes" : "Click any text to edit");
    else if (!dirty) status("");
  }

  function save() {
    if (!dirty || !tracked) return;
    var live = tracked;
    status("Saving…");
    fetch(location.pathname, { cache: "no-store" })
      .then(function (r) { return r.text(); })
      .then(function (src) {
        var doc = new DOMParser().parseFromString(src, "text/html");
        var orig = blocks(doc);
        var changed = 0;
        var aligned = orig.length === live.length && live.every(function (el, i) {
          return orig[i].tagName === el.tagName;
        });
        if (aligned) {
          live.forEach(function (el, i) {
            if (el.innerHTML === orig[i].innerHTML) return;
            orig[i].innerHTML = el.innerHTML;
            changed++;
          });
        } else {
          var used = new Set();
          live.forEach(function (el, i) {
            if (el.innerHTML === snapshot[i]) return;
            var text = norm(snapshotText(snapshot[i]));
            var match = null;
            for (var k = 0; k < orig.length; k++) {
              if (used.has(k) || orig[k].tagName !== el.tagName) continue;
              if (norm(orig[k].textContent) === text) { match = k; break; }
            }
            if (match === null)
              throw new Error("Couldn't find “" + text.slice(0, 40) + "…” in the saved page");
            used.add(match);
            orig[match].innerHTML = el.innerHTML;
            changed++;
          });
        }
        var doctype = /^\s*<!doctype[^>]*>/i.exec(src);
        var html = (doctype ? doctype[0] : "<!DOCTYPE html>") + "\n" +
          doc.documentElement.outerHTML + "\n";
        return fetch("/__save", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ file: location.pathname, html: html }),
        }).then(function (r) {
          return r.json().then(function (j) {
            if (!j.ok) throw new Error(j.error || "Save failed");
            snapshot = live.map(function (el) { return el.innerHTML; });
            setDirty(false);
            status("Saved " + changed + (changed === 1 ? " change" : " changes"));
          });
        });
      })
      .catch(function (e) {
        status(
          /Failed to fetch|JSON/.test(e.message)
            ? "Can't save: start the preview with the edit server"
            : e.message,
          true
        );
      });
  }

  function snapshotText(html) {
    var d = document.createElement("div");
    d.innerHTML = html;
    return d.textContent;
  }

  document.addEventListener("input", function (e) {
    if (editing && e.target.closest && e.target.closest("[contenteditable]")) setDirty(true);
  });
  document.addEventListener("keydown", function (e) {
    if ((e.metaKey || e.ctrlKey) && e.key === "s" && editing) {
      e.preventDefault();
      save();
    } else if (editing && e.key === "Enter" && e.target.closest && e.target.closest("[contenteditable]")) {
      e.preventDefault();
    } else if (editing && e.key === "Escape") {
      document.activeElement && document.activeElement.blur();
    }
  });
  document.addEventListener("paste", function (e) {
    if (!editing || !e.target.closest || !e.target.closest("[contenteditable]")) return;
    e.preventDefault();
    var text = (e.clipboardData || window.clipboardData).getData("text/plain");
    document.execCommand("insertText", false, text.replace(/\s*\n\s*/g, " "));
  });
  document.addEventListener("click", function (e) {
    if (editing && e.target.closest && e.target.closest("[contenteditable] a, a [contenteditable], a[contenteditable]"))
      e.preventDefault();
  }, true);
  document.addEventListener(
    "click",
    function (e) {
      if (editing || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || a.target === "_blank") return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.hash) return;
      var file = url.pathname.split("/").pop() || "index.html";
      var isPreview = file === "index.html" || PROJECTS.some(function (p) { return p.href === file; });
      e.preventDefault();
      e.stopImmediatePropagation();
      location.href = false
        ? "/assets/" + file + url.search + url.hash
        : url.href;
    },
    true
  );
  window.addEventListener("beforeunload", function (e) {
    if (dirty) {
      e.preventDefault();
      e.returnValue = "";
    }
  });

  function buildUi() {
    if (document.querySelector(".lo-switch")) return;
    var bar = document.createElement("div");
    bar.className = "lo-switch";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Layout option");
    OPTIONS.forEach(function (o) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.value = o[0];
      b.textContent = o[1];
      b.addEventListener("click", function () {
        apply(o[0]);
      });
      bar.appendChild(b);
    });
    var sep = document.createElement("span");
    sep.className = "lo-sep";
    bar.appendChild(sep);
    root.classList.remove("lo-show-grid");

    var editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "lo-edit-btn";
    editBtn.textContent = "Edit text";
    editBtn.setAttribute("aria-pressed", "false");
    editBtn.addEventListener("click", function () {
      setEditing(!editing);
    });
    bar.appendChild(editBtn);
    var saveBtn = document.createElement("button");
    saveBtn.type = "button";
    saveBtn.className = "lo-save";
    saveBtn.textContent = "Save";
    saveBtn.hidden = true;
    saveBtn.addEventListener("click", save);
    bar.appendChild(saveBtn);
    var st = document.createElement("span");
    st.className = "lo-status";
    st.setAttribute("aria-live", "polite");
    bar.appendChild(st);
    document.body.appendChild(bar);

  }

  function decorate() {
    buildUi();
    cover();
    more();
    fitCover();
    alignCaptions();
  }

  function init() {
    decorate();
    apply(current);
    var timer;
    new MutationObserver(function () {
      clearTimeout(timer);
      timer = setTimeout(decorate, 120);
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (current !== "current") root.setAttribute("data-layout", current);
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
})();
