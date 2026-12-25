/* Enlift - shared site script */
(function () {
  "use strict";

  var esc = function (t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var slugify = function (t) {
    return String(t || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  };
  var formatDate = function (d) {
    var dt = new Date(d);
    return isNaN(dt) ? "" : dt.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  };
  var pad = function (n) { return n < 10 ? "0" + n : String(n); };

  /* ---------- Templates (must match the static HTML) ---------- */
  var render = {
    stats: function (s) {
      return (s.stats || []).map(function (x) {
        return '<div class="stat"><span class="stat-value">' + esc(x.value) + '</span><span class="stat-label">' + esc(x.label) + "</span></div>";
      }).join("");
    },
    programs: function (s) {
      return (s.programs || []).map(function (p, i) {
        return '<article class="program"><span class="program-num">' + pad(i + 1) + "</span><h3>" + esc(p.title) + "</h3><p>" + esc(p.description) +
          '</p><a href="#enquiry" class="link-arrow" data-program="' + esc(p.title) + '">Enquire now</a></article>';
      }).join("");
    },
    teach: function (s) {
      return (s.programs || []).map(function (p) { return "<li>" + esc(p.title) + "</li>"; }).join("");
    },
    audience: function (s) {
      return (s.audience || []).map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("");
    },
    faqs: function (s) {
      return (s.faqs || []).map(function (f) {
        return '<details class="faq-item"><summary>' + esc(f.question) + '</summary><div class="faq-a"><p>' + esc(f.answer) + "</p></div></details>";
      }).join("");
    },
    interest: function (s) {
      return '<option value="">Select a program</option>' + (s.programs || []).map(function (p) {
        return "<option>" + esc(p.title) + "</option>";
      }).join("") + "<option>Other</option>";
    }
  };

  var postCard = function (p) {
    var url = "post.html?slug=" + encodeURIComponent(slugify(p.title));
    return '<article class="post-card">' +
      (p.cover ? '<a href="' + url + '" class="thumb" tabindex="-1" aria-hidden="true"><img src="' + esc(p.cover) + '" alt="" loading="lazy" width="640" height="360"></a>' : "") +
      '<div class="body"><div class="post-meta"><time datetime="' + esc(p.date) + '">' + formatDate(p.date) + "</time></div>" +
      '<h3><a href="' + url + '">' + esc(p.title) + "</a></h3><p>" + esc(p.excerpt) + "</p>" +
      '<a class="link-arrow" href="' + url + '" aria-label="Read: ' + esc(p.title) + '">Read article</a></div></article>';
  };

  var getPosts = function () {
    return fetch("content/blog.json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        return (d.posts || []).slice().sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
      });
  };

  window.Enlift = { esc: esc, slugify: slugify, formatDate: formatDate, postCard: postCard, getPosts: getPosts };

  /* ---------- Mobile menu ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); toggle.focus(); }
    });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Editable content from content/settings.json ---------- */
  fetch("content/settings.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (s) {
      if (!s) return;
      document.querySelectorAll("[data-set]").forEach(function (el) {
        var v = s[el.getAttribute("data-set")];
        if (v) el.textContent = v;
      });
      document.querySelectorAll("[data-render]").forEach(function (el) {
        var fn = render[el.getAttribute("data-render")];
        if (!fn) return;
        var html = fn(s);
        if (!html) return;
        if (el.tagName === "SELECT") { var keep = el.value; el.innerHTML = html; el.value = keep; }
        else el.innerHTML = html;
      });
      document.querySelectorAll("[data-email]").forEach(function (el) {
        if (s.contactEmail) { el.href = "mailto:" + s.contactEmail; el.textContent = s.contactEmail; }
        else el.closest("li") && (el.closest("li").hidden = true);
      });
      document.querySelectorAll("[data-phone]").forEach(function (el) {
        var li = el.closest("li");
        if (s.phone) { el.href = "tel:" + s.phone.replace(/[^\d+]/g, ""); el.textContent = s.phone; if (li) li.hidden = false; }
        else if (li) li.hidden = true;
      });
      // keep FAQ structured data in sync for search engines
      var ld = document.getElementById("faq-ld");
      if (ld && s.faqs && s.faqs.length) {
        ld.textContent = JSON.stringify({
          "@context": "https://schema.org", "@type": "FAQPage",
          "mainEntity": s.faqs.map(function (f) {
            return { "@type": "Question", "name": f.question, "acceptedAnswer": { "@type": "Answer", "text": f.answer } };
          })
        });
      }
    })
    .catch(function () {});

  /* ---------- Home: program "Enquire" links pre-select the program ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-program]");
    if (!a) return;
    var sel = document.getElementById("f-interest");
    if (sel) sel.value = a.getAttribute("data-program");
  });

  /* ---------- Home: latest articles ---------- */
  var latest = document.getElementById("latest-posts");
  if (latest) {
    getPosts().then(function (posts) {
      if (!posts.length) { var sec = document.getElementById("insights"); if (sec) sec.hidden = true; return; }
      latest.innerHTML = posts.slice(0, 3).map(postCard).join("");
    }).catch(function () { var sec = document.getElementById("insights"); if (sec) sec.hidden = true; });
  }

  /* ---------- Mobile sticky CTA (hidden while the form is on screen) ---------- */
  var bar = document.querySelector(".mobile-cta");
  var formBox = document.getElementById("enquiry");
  if (bar && formBox && "IntersectionObserver" in window) {
    document.body.classList.add("has-mobile-cta");
    var heroTop = document.querySelector(".hero");
    var visible = { form: false, top: true };
    var update = function () { bar.classList.toggle("hide", visible.form || visible.top); };
    new IntersectionObserver(function (en) { visible.form = en[0].isIntersecting; update(); }).observe(formBox);
    new IntersectionObserver(function (en) { visible.top = en[0].isIntersecting; update(); }, { threshold: 0.6 }).observe(heroTop.querySelector(".cta-row"));
  }
})();
