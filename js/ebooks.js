(function () {
  "use strict";
  var list = document.getElementById("ebook-list");
  var E = window.Enlift;

  fetch("content/ebooks.json", { cache: "no-cache" })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      var books = d.ebooks || [];
      if (!books.length) { list.innerHTML = '<p class="empty">New e-books are coming soon.</p>'; return; }
      list.innerHTML = books.map(function (b) {
        var read = "reader.html?book=" + encodeURIComponent(E.slugify(b.title));
        var cover = b.cover
          ? '<img src="' + E.esc(b.cover) + '" alt="Cover of ' + E.esc(b.title) + '" loading="lazy">'
          : '<div class="ph"><strong>' + E.esc(b.title) + "</strong><span>Enlift</span></div>";
        return '<article class="book-card"><div class="book-cover">' + cover + "</div><div>" +
          "<h3>" + E.esc(b.title) + "</h3><p>" + E.esc(b.description) + "</p>" +
          '<div class="book-actions"><a class="btn btn-sm" href="' + read + '">Read online</a>' +
          '<a class="btn btn-outline btn-sm" href="' + E.esc(b.file) + '" download>Download PDF</a></div></div></article>';
      }).join("");
    })
    .catch(function () { list.innerHTML = '<p class="empty">Could not load e-books. Please refresh the page.</p>'; });
})();
