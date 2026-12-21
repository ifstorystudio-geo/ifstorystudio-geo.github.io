/* IFSTORY GEO — theme toggle + archive list rendering */
(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "ifstorygeo-theme";

  /* ---------- theme toggle ---------- */
  function currentTheme() {
    var saved = root.getAttribute("data-theme");
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function syncToggleLabel() {
    var btn = document.querySelector(".theme-toggle");
    if (!btn) return;
    var next = currentTheme() === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환";
    btn.setAttribute("aria-label", next);
    btn.setAttribute("title", next);
  }

  var toggle = document.querySelector(".theme-toggle");
  if (toggle) {
    syncToggleLabel();
    toggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
      syncToggleLabel();
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () { if (!root.getAttribute("data-theme")) syncToggleLabel(); };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
    }
  }

  /* ---------- year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- archive list from data/posts.json ---------- */
  var grid = document.getElementById("archive-grid");
  if (!grid) return;

  var emptyEl = document.getElementById("archive-empty");
  var filtersEl = document.getElementById("category-filters");
  var endpoint = grid.getAttribute("data-endpoint") || "data/posts.json";
  var allPosts = [];
  var activeCategory = "전체";

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function buildCard(post) {
    var card = el("article", "post-card");

    var thumbLink = el("a", "post-thumb");
    thumbLink.href = post.url;
    thumbLink.setAttribute("aria-label", post.title + " 읽기");
    thumbLink.tabIndex = -1;
    if (post.cover) {
      var img = el("img");
      img.src = post.cover;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      thumbLink.appendChild(img);
    }
    card.appendChild(thumbLink);

    var body = el("div", "post-card-body");

    var metaRow = el("div", "meta-row");
    if (post.category) metaRow.appendChild(el("span", "chip", post.category));
    var metaText = [post.episode, post.date].filter(Boolean).join(" · ");
    if (metaText) metaRow.appendChild(el("span", "meta", metaText));
    body.appendChild(metaRow);

    var h3 = el("h3");
    var titleLink = el("a", null, post.title);
    titleLink.href = post.url;
    h3.appendChild(titleLink);
    body.appendChild(h3);

    if (post.summary) body.appendChild(el("p", null, post.summary));

    if (Array.isArray(post.tags) && post.tags.length) {
      var tagRow = el("div", "tag-row");
      post.tags.forEach(function (t) { tagRow.appendChild(el("span", "tag", "#" + t)); });
      body.appendChild(tagRow);
    }

    card.appendChild(body);
    return card;
  }

  function render() {
    grid.textContent = "";
    var visible = allPosts.filter(function (p) {
      return activeCategory === "전체" || p.category === activeCategory;
    });
    visible.forEach(function (p) { grid.appendChild(buildCard(p)); });

    if (emptyEl) {
      emptyEl.hidden = allPosts.length > 0;
    }
    if (allPosts.length === 0 && emptyEl) {
      // keep the static empty state as-is
    }
  }

  function buildFilters() {
    if (!filtersEl) return;
    var cats = ["전체"];
    allPosts.forEach(function (p) {
      if (p.category && cats.indexOf(p.category) === -1) cats.push(p.category);
    });
    if (cats.length <= 2) { filtersEl.hidden = true; return; }

    filtersEl.textContent = "";
    cats.forEach(function (cat) {
      var b = el("button", "filter-btn", cat);
      b.type = "button";
      b.setAttribute("aria-pressed", cat === activeCategory ? "true" : "false");
      b.addEventListener("click", function () {
        activeCategory = cat;
        filtersEl.querySelectorAll(".filter-btn").forEach(function (x) {
          x.setAttribute("aria-pressed", x === b ? "true" : "false");
        });
        render();
      });
      filtersEl.appendChild(b);
    });
    filtersEl.hidden = false;
  }

  fetch(endpoint, { cache: "no-store" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      allPosts = Array.isArray(data.posts) ? data.posts.slice() : [];
      allPosts.sort(function (a, b) {
        return String(b.date || "").localeCompare(String(a.date || ""));
      });
      buildFilters();
      render();
    })
    .catch(function () {
      /* Static empty state stays visible when the JSON cannot be loaded. */
    });
})();
