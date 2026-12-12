// URL'deki ?q= parametresine göre Yazılar sayfasındaki kartları filtreler.
// Esnek arama: büyük/küçük harf, Türkçe karakter, noktalama ve kelime sırası önemsizdir;
// başlık, kategori ve özet metninde arar; küçük yazım hatalarını tolere eder.
(function () {
  var params = new URLSearchParams(window.location.search);
  var query = params.get("q");

  var listContainer = document.querySelector(".post-list-cards");
  if (!listContainer || !query || !query.trim()) return;

  var input = document.querySelector(".header-search input[name='q']");
  if (input) input.value = query;

  function normalize(str) {
    return (str || "")
      .toLocaleLowerCase("tr-TR")
      .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ı/g, "i")
      .replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
      .normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  // İki kelime arasındaki harf farkı (en fazla `max` kadar mı?)
  function closeEnough(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return false;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      var rowMin = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[j] < rowMin) rowMin = cur[j];
      }
      if (rowMin > max) return false;
      prev = cur;
    }
    return prev[b.length] <= max;
  }

  function termMatches(term, text, words, joined) {
    if (text.indexOf(term) !== -1) return true;      // kelimenin bir parçası bile olsa
    if (term.length >= 4 && joined.indexOf(term) !== -1) return true; // "onyargi" = "ön yargı"
    if (term.length < 4) return false;
    var max = term.length >= 7 ? 2 : 1;               // küçük yazım hatası payı
    for (var k = 0; k < words.length; k++) {
      var w = words[k];
      if (closeEnough(term, w, max)) return true;
      if (w.length > term.length && closeEnough(term, w.slice(0, term.length), max)) return true;
    }
    return false;
  }

  var terms = normalize(query).split(" ").filter(Boolean);
  var cards = listContainer.querySelectorAll(".list-card");
  var matchCount = 0;

  cards.forEach(function (card) {
    var text = normalize(card.textContent + " " + (card.getAttribute("data-category") || ""));
    var words = text.split(" ");
    var joined = words.join("");
    var ok = terms.every(function (t) { return termMatches(t, text, words, joined); });
    card.style.display = ok ? "" : "none";
    if (ok) matchCount++;
  });

  document.querySelectorAll(".filter-pill").forEach(function (p) {
    p.classList.toggle("active", p.getAttribute("data-filter") === "all");
  });

  var status = document.createElement("p");
  status.className = "search-status";
  status.textContent =
    matchCount === 0
      ? '"' + query + '" için sonuç bulunamadı. '
      : '"' + query + '" için ' + matchCount + " sonuç bulundu. ";

  var clearLink = document.createElement("a");
  clearLink.href = "yazilar.html";
  clearLink.textContent = "Aramayı temizle";
  status.appendChild(clearLink);

  listContainer.parentNode.insertBefore(status, listContainer);
})();
