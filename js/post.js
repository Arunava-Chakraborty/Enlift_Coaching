(function () {
  "use strict";
  var el = document.getElementById("post");
  var crumb = document.getElementById("crumb-title");
  var E = window.Enlift;
  var slug = new URLSearchParams(location.search).get("slug");

  function setMeta(sel, attr, val) { var m = document.querySelector(sel); if (m) m.setAttribute(attr, val); }

  E.getPosts().then(function (posts) {
    var p = posts.find(function (x) { return E.slugify(x.title) === slug; });
    if (!p) {
      document.title = "Article not found | Enlift";
      el.innerHTML = '<header class="article-head"><h1>Article not found</h1><p class="muted">This article may have been moved or removed.</p></header><a class="btn" href="blog.html">Browse all articles</a>';
      return;
    }
    var url = location.origin + location.pathname + "?slug=" + encodeURIComponent(slug);
    document.title = p.title + " | Enlift Blog";
    setMeta('meta[name="description"]', "content", p.excerpt || "");
    setMeta('meta[property="og:title"]', "content", p.title);
    setMeta('meta[property="og:description"]', "content", p.excerpt || "");
    setMeta('meta[property="og:url"]', "content", url);
    setMeta('link[rel="canonical"]', "href", url);
    if (p.cover) setMeta('meta[property="og:image"]', "content", new URL(p.cover, location.origin).href);
    if (crumb) crumb.textContent = p.title;

    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "BlogPosting",
      "headline": p.title, "description": p.excerpt || "", "datePublished": p.date,
      "author": { "@type": "Organization", "name": "Enlift" },
      "publisher": { "@type": "Organization", "name": "Enlift" },
      "mainEntityOfPage": url, "image": p.cover ? new URL(p.cover, location.origin).href : undefined
    });
    document.head.appendChild(ld);

    el.innerHTML =
      '<header class="article-head"><div class="post-meta"><time datetime="' + E.esc(p.date) + '">' + E.formatDate(p.date) + '</time> | Enlift</div>' +
      "<h1>" + E.esc(p.title) + "</h1>" +
      (p.excerpt ? '<p class="muted" style="font-size:1.15rem">' + E.esc(p.excerpt) + "</p>" : "") + "</header>" +
      (p.cover ? '<img class="article-cover" src="' + E.esc(p.cover) + '" alt="' + E.esc(p.title) + '">' : "") +
      '<div class="prose">' + window.renderMarkdown(p.body || "") + "</div>" +
      '<aside class="article-foot"><p>Want to learn this with guidance from working IT professionals?</p><a class="btn" href="index.html#enquiry">Book a free demo class</a></aside>';
  }).catch(function () { el.innerHTML = '<p class="muted">Could not load this article. Please refresh the page.</p>'; });
})();
