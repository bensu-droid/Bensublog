// Bensu blog — menü, kaydırma efekti, kategori/arşiv filtresi, esnek arama, bağlantı kopyalama.
(function () {
  "use strict";

  /* ---------- Mobil menü ---------- */
  var toggle = document.querySelector(".nav-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* ---------- Kaydırınca belirme ---------- */
  var items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Bağlantı kopyala ---------- */
  document.querySelectorAll(".copy-link").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var url = btn.getAttribute("data-url");
      var done = function () { btn.textContent = "Kopyalandı ✓"; setTimeout(function () { btn.textContent = "Bağlantıyı kopyala"; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt("Bağlantı:", url); });
      else prompt("Bağlantı:", url);
    });
  });

  /* ---------- Yazılar sayfası: filtre + arama ---------- */
  var list = document.querySelector(".post-list-all");
  if (!list) return;

  var cards = Array.prototype.slice.call(list.querySelectorAll(".post-card"));
  var pills = document.querySelectorAll(".filter-pill");
  var statusEl = document.querySelector(".search-status");
  var emptyEl = document.querySelector(".empty-note");

  function setActivePill(value) {
    pills.forEach(function (p) { p.classList.toggle("active", p.getAttribute("data-filter") === value); });
  }

  function show(predicate) {
    var n = 0;
    cards.forEach(function (c) {
      var ok = predicate(c);
      c.style.display = ok ? "" : "none";
      if (ok) { n++; c.classList.add("is-visible"); }
    });
    if (emptyEl) emptyEl.hidden = n !== 0;
    return n;
  }

  function filterBy(value) {
    if (statusEl) statusEl.hidden = true;
    if (!value || value === "all") { setActivePill("all"); return show(function () { return true; }); }
    if (value.indexOf("ay-") === 0) {
      var month = value.slice(3);
      setActivePill("");
      return show(function (c) { return c.getAttribute("data-month") === month; });
    }
    setActivePill(value);
    return show(function (c) { return c.getAttribute("data-category") === value; });
  }

  pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      var v = pill.getAttribute("data-filter");
      history.replaceState(null, "", v === "all" ? location.pathname : "#" + encodeURIComponent(v));
      filterBy(v);
    });
  });

  window.addEventListener("hashchange", function () { filterBy(decodeURIComponent(location.hash.slice(1))); });

  /* ---------- Esnek arama ----------
     Büyük/küçük harf, Türkçe karakter, noktalama, boşluk ve kelime sırası önemsiz;
     başlık, kategori, özet ve yazının tüm metninde arar; küçük yazım hatalarını tolere eder. */
  function normalize(str) {
    return (str || "")
      .toLocaleLowerCase("tr-TR")
      .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
      .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function closeEnough(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return false;
    var prev = [], cur, i, j, rowMin;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; rowMin = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return false;
      prev = cur;
    }
    return prev[b.length] <= max;
  }

  function termMatches(term, doc) {
    if (doc.text.indexOf(term) !== -1) return true;
    if (term.length < 4) return false;
    if (doc.joined.indexOf(term) !== -1) return true; // "onyargi" = "ön yargı"
    var max = term.length >= 7 ? 2 : 1;
    for (var k = 0; k < doc.words.length; k++) {
      var w = doc.words[k];
      if (closeEnough(term, w, max)) return true;
      if (w.length > term.length && closeEnough(term, w.slice(0, term.length), max)) return true;
    }
    return false;
  }

  function makeDoc(str) {
    var text = normalize(str);
    var words = text.split(" ");
    var seen = {}, uniq = [];
    words.forEach(function (w) { if (w && !seen[w]) { seen[w] = 1; uniq.push(w); } });
    return { text: text, words: uniq, joined: words.join("") };
  }

  var query = new URLSearchParams(location.search).get("q");
  var input = document.querySelector(".search-form input[name='q']");

  if (!query || !query.trim()) {
    filterBy(decodeURIComponent(location.hash.slice(1)));
    return;
  }
  if (input) input.value = query;

  function runSearch(fullText) {
    var terms = normalize(query).split(" ").filter(Boolean);
    var docs = cards.map(function (c) {
      var extra = fullText[c.getAttribute("data-url")] || "";
      return makeDoc(c.textContent + " " + c.getAttribute("data-category") + " " + extra);
    });
    setActivePill("all");
    var i = 0;
    var n = show(function () { var d = docs[i++]; return terms.every(function (t) { return termMatches(t, d); }); });
    if (emptyEl) emptyEl.hidden = true;
    if (statusEl) {
      statusEl.hidden = false;
      statusEl.textContent = n === 0
        ? "“" + query + "” için sonuç bulunamadı. Farklı bir kelime deneyebilirsin. "
        : "“" + query + "” için " + n + " sonuç bulundu. ";
      var a = document.createElement("a");
      a.href = location.pathname;
      a.textContent = "Aramayı temizle";
      statusEl.appendChild(a);
    }
  }

  fetch((document.documentElement.getAttribute("data-base") || "") + "/search.json")
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var map = {};
      data.forEach(function (p) { map[p.url] = p.title + " " + p.text; });
      runSearch(map);
    })
    .catch(function () { runSearch({}); });
})();
