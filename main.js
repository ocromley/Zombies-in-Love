/* Zombies in Love (?) — site logic */
(function () {
  "use strict";

  var LS_KEY = "zil_stories"; // browser-saved (draft) stories

  /* ---------- helpers ---------- */
  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function fmtDate(iso) {
    var d = new Date(iso + "T12:00:00");
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  }
  function getLocal() {
    try { return JSON.parse(localStorage.getItem(LS_KEY) || "[]"); }
    catch (e) { return []; }
  }
  function saveLocal(list) {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
  }
  function allStories() {
    // built-in (permanent) + browser-saved drafts, newest first
    return BUILTIN_STORIES.concat(getLocal()).sort(function (a, b) {
      return a.date < b.date ? 1 : -1;
    });
  }
  function findStory(slug) {
    var list = allStories();
    for (var i = 0; i < list.length; i++) if (list[i].slug === slug) return { s: list[i], i: i, list: list };
    return null;
  }
  function makeSlug(title) {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") +
      "-" + Date.now().toString(36);
  }
  function excerpt(story) {
    var first = "";
    for (var i = 0; i < story.paragraphs.length; i++) {
      if (story.paragraphs[i].t === "p") { first = story.paragraphs[i].x; break; }
    }
    return first.length > 190 ? first.slice(0, 190).trim() + "…" : first;
  }

  /* ---------- routing ---------- */
  var views = { home: $("#view-home"), reader: $("#view-reader"), about: $("#view-about"), add: $("#view-add") };
  function show(name) {
    Object.keys(views).forEach(function (k) { views[k].classList.toggle("hidden", k !== name); });
    document.querySelectorAll("[data-nav]").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === name);
    });
    window.scrollTo(0, 0);
  }
  function route() {
    var h = location.hash || "#/";
    if (h.indexOf("#/story/") === 0) {
      var found = findStory(h.slice(8));
      if (found) { renderReader(found); show("reader"); return; }
    } else if (h === "#/about") { show("about"); return; }
    else if (h === "#/add") { show("add"); return; }
    renderHome(); show("home");
  }

  /* ---------- home ---------- */
  function renderHome() {
    var cards = $("#cards");
    cards.innerHTML = "";
    var list = allStories();
    $("#story-count").textContent = list.length + (list.length === 1 ? " story" : " stories");
    list.forEach(function (s) {
      var a = el("a", "card");
      a.href = "#/story/" + s.slug;
      var imgWrap = el("div", "card-img");
      if (s.image) {
        var img = el("img"); img.src = s.image; img.alt = s.title; imgWrap.appendChild(img);
      } else {
        imgWrap.style.background = "linear-gradient(135deg,#3f6b4f,#9b2c2c)";
      }
      var body = el("div", "card-body");
      body.appendChild(el("span", "card-date", fmtDate(s.date)));
      body.appendChild(el("h3", "card-title", s.title));
      body.appendChild(el("p", "card-excerpt", excerpt(s)));
      body.appendChild(el("span", "card-read", "Read story →"));
      a.appendChild(imgWrap); a.appendChild(body);
      cards.appendChild(a);
    });
  }

  /* ---------- reader ---------- */
  function renderReader(found) {
    var s = found.s, list = found.list, i = found.i;
    var r = $("#reader");
    r.innerHTML = "";

    r.appendChild(Object.assign(el("a", "reader-back", "← All stories"), { href: "#/" }));

    r.appendChild(el("h1", "reader-title", s.title));
    var meta = el("div", "reader-meta");
    meta.appendChild(el("span", null, fmtDate(s.date)));
    meta.appendChild(el("span", "author", "by Gregory Grzegorzowicz"));
    var isLocal = getLocal().some(function (x) { return x.slug === s.slug; });
    if (isLocal) meta.appendChild(el("span", "badge", "Saved in this browser"));
    r.appendChild(meta);

    if (s.image) {
      var fig = el("figure", "reader-fig");
      var img = el("img"); img.src = s.image; img.alt = s.title;
      fig.appendChild(img); r.appendChild(fig);
    }

    var prose = el("div", "prose");
    s.paragraphs.forEach(function (p) {
      prose.appendChild(el(p.t === "q" ? "blockquote" : "p", p.t === "q" ? "quote-block" : null, p.x));
    });
    r.appendChild(prose);

    // prev / next (in chronological reading order: oldest → newest)
    var nav = el("nav", "reader-nav");
    var chronological = list.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var pos = chronological.findIndex(function (x) { return x.slug === s.slug; });
    if (pos > 0) {
      var prev = el("a", null); prev.href = "#/story/" + chronological[pos - 1].slug;
      prev.appendChild(el("small", null, "← Previous"));
      prev.appendChild(document.createTextNode(chronological[pos - 1].title));
      nav.appendChild(prev);
    }
    if (pos < chronological.length - 1 && pos > -1) {
      var next = el("a", "next");
      next.href = "#/story/" + chronological[pos + 1].slug;
      next.appendChild(el("small", null, "Next →"));
      next.appendChild(document.createTextNode(chronological[pos + 1].title));
      nav.appendChild(next);
    }
    r.appendChild(nav);
  }

  /* ---------- add-story form ---------- */
  var pendingImage = "";
  $("#f-image").addEventListener("change", function (e) {
    var file = e.target.files[0];
    pendingImage = "";
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      $("#form-msg").textContent = "Image is large — it may exceed browser storage limits.";
    }
    var reader = new FileReader();
    reader.onload = function () { pendingImage = reader.result; };
    reader.readAsDataURL(file);
  });

  $("#add-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var title = $("#f-title").value.trim();
    var date = $("#f-date").value;
    var body = $("#f-body").value.trim();
    if (!title || !date || !body) return;

    var paras = body.split(/\n\s*\n/).map(function (x) { return x.trim(); })
      .filter(Boolean).map(function (x) { return { t: "p", x: x }; });

    var list = getLocal();
    list.push({ slug: makeSlug(title), title: title, date: date, image: pendingImage, paragraphs: paras });
    try {
      saveLocal(list);
    } catch (err) {
      $("#form-msg").textContent = "Could not save — image too large for browser storage. Try a smaller image.";
      return;
    }
    $("#form-msg").textContent = "Saved! 🧟";
    e.target.reset();
    pendingImage = "";
    renderLocalList();
    setTimeout(function () { location.hash = "#/story/" + list[list.length - 1].slug; }, 600);
  });

  function renderLocalList() {
    var box = $("#local-list");
    var list = getLocal();
    box.innerHTML = "";
    if (!list.length) { box.appendChild(el("p", "muted", "None yet.")); return; }
    list.forEach(function (s) {
      var row = el("div", "local-item");
      var a = el("a", null, s.title); a.href = "#/story/" + s.slug;
      row.appendChild(a);
      var btn = el("button", "del-btn", "Delete");
      btn.addEventListener("click", function () {
        saveLocal(getLocal().filter(function (x) { return x.slug !== s.slug; }));
        renderLocalList();
      });
      row.appendChild(btn);
      box.appendChild(row);
    });
  }

  /* ---------- boot ---------- */
  window.addEventListener("hashchange", route);
  $("#f-date").valueAsDate = new Date();
  renderLocalList();
  route();
})();