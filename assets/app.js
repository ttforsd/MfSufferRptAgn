/* MSRA High-Yield Notes — theme toggle, catalogue search, TOC scrollspy */
(function () {
  "use strict";

  var root = document.documentElement;
  var themeBtn = document.getElementById("theme-toggle");
  var media = window.matchMedia("(prefers-color-scheme: dark)");

  function activeTheme() {
    return root.dataset.theme || (media.matches ? "dark" : "light");
  }

  function syncThemeButton() {
    if (!themeBtn) return;
    var dark = activeTheme() === "dark";
    var icon = themeBtn.querySelector(".theme-icon");
    var label = themeBtn.querySelector(".theme-label");
    if (icon) icon.textContent = dark ? "☀️" : "🌙";
    if (label) label.textContent = dark ? "Light" : "Dark";
    themeBtn.setAttribute("aria-label", "Switch to " + (dark ? "light" : "dark") + " theme");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = activeTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("msra-theme", next);
      } catch (e) {
        /* ignore */
      }
      syncThemeButton();
    });
    var onSystemChange = function () {
      if (!root.dataset.theme) syncThemeButton();
    };
    if (media.addEventListener) media.addEventListener("change", onSystemChange);
    else if (media.addListener) media.addListener(onSystemChange);
    syncThemeButton();
  }

  // ----- Catalogue search (home page) -----
  var search = document.getElementById("search");
  if (search) {
    var cards = Array.prototype.slice.call(
      document.querySelectorAll("#card-grid .card")
    );
    var status = document.getElementById("search-status");
    var total = cards.length;

    var applySearch = function () {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      cards.forEach(function (card) {
        var hit = !q || (card.dataset.search || "").indexOf(q) !== -1;
        card.hidden = !hit;
        if (hit) shown += 1;
      });
      if (status) {
        status.textContent = q
          ? shown + " of " + total + " topics match “" + search.value.trim() + "”"
          : total + " topics";
      }
    };

    search.addEventListener("input", applySearch);
    document.addEventListener("keydown", function (event) {
      var tag = (document.activeElement && document.activeElement.tagName) || "";
      if (event.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag)) {
        event.preventDefault();
        search.focus();
      }
    });
    applySearch();
  }

  // ----- Contents scrollspy (topic pages) -----
  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll('.toc a[href^="#"]')
  );
  if (tocLinks.length) {
    var byId = {};
    tocLinks.forEach(function (a) {
      var id;
      try {
        id = decodeURIComponent(a.getAttribute("href").slice(1));
      } catch (e) {
        id = a.getAttribute("href").slice(1);
      }
      byId[id] = a;
    });

    var headings = Array.prototype.slice.call(
      document.querySelectorAll(".markdown h2[id], .markdown h3[id]")
    );
    var ticking = false;

    var scrollContainer = function (el) {
      while (el && el !== document.body && el !== document.documentElement) {
        var style = window.getComputedStyle(el);
        if (
          /(auto|scroll)/.test(style.overflowY) &&
          el.scrollHeight > el.clientHeight
        ) {
          return el;
        }
        el = el.parentElement;
      }
      return null;
    };

    var updateSpy = function () {
      ticking = false;
      var current = null;
      for (var i = 0; i < headings.length; i += 1) {
        if (headings[i].getBoundingClientRect().top <= 130) current = headings[i].id;
        else break;
      }

      tocLinks.forEach(function (a) {
        a.classList.remove("active");
      });
      if (current && byId[current]) {
        var link = byId[current];
        link.classList.add("active");
        var nav = scrollContainer(link);
        if (nav) {
          var linkRect = link.getBoundingClientRect();
          var navRect = nav.getBoundingClientRect();
          if (linkRect.top < navRect.top) {
            nav.scrollTop += linkRect.top - navRect.top - 4;
          } else if (linkRect.bottom > navRect.bottom) {
            nav.scrollTop += linkRect.bottom - navRect.bottom + 4;
          }
        }
      }
    };

    var onScroll = function () {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateSpy);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    updateSpy();
  }
})();
