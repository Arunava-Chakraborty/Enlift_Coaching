(function () {
  "use strict";
  var list = document.getElementById("blog-list");
  var search = document.getElementById("blog-search");
  var E = window.Enlift, posts = [];

  function show(items) {
    list.innerHTML = items.length ? items.map(E.postCard).join("") : '<p class="empty">No articles found.</p>';
  }
  E.getPosts().then(function (p) { posts = p; show(posts); })
    .catch(function () { list.innerHTML = '<p class="empty">Could not load articles. Please refresh the page.</p>'; });

  search.addEventListener("input", function () {
    var q = search.value.toLowerCase().trim();
    show(posts.filter(function (p) { return (p.title + " " + p.excerpt).toLowerCase().indexOf(q) !== -1; }));
  });
})();
