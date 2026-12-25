/* Lightweight Markdown renderer (no external library).
   Supports headings, bold, italic, strike, links, images, lists, code blocks,
   inline code, blockquotes, horizontal rules and paragraphs. */
(function () {
  function esc(t) { return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function safeUrl(u) { return /^\s*(javascript|data|vbscript):/i.test(u) ? "#" : u.replace(/"/g, "%22"); }
  function inline(t) {
    var codes = [];
    t = t.replace(/`([^`]+)`/g, function (_, c) { codes.push(c); return "\u0000" + (codes.length - 1) + "\u0000"; });
    t = esc(t);
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, function (_, a, u) { return '<img src="' + safeUrl(u) + '" alt="' + a + '" loading="lazy">'; });
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, function (_, a, u) {
      var ext = /^https?:/i.test(u) ? ' target="_blank" rel="noopener"' : "";
      return '<a href="' + safeUrl(u) + '"' + ext + ">" + a + "</a>";
    });
    t = t.replace(/(\*\*|__)(.+?)\1/g, "<strong>$2</strong>");
    t = t.replace(/(^|[^*\w])(\*|_)(?!\s)(.+?)\2(?!\w)/g, "$1<em>$3</em>");
    t = t.replace(/~~(.+?)~~/g, "<del>$1</del>");
    t = t.replace(/\u0000(\d+)\u0000/g, function (_, i) { return "<code>" + esc(codes[i]) + "</code>"; });
    return t;
  }
  window.renderMarkdown = function (src) {
    var lines = String(src).replace(/\r\n?/g, "\n").split("\n");
    var out = [], i = 0, m;
    var listRe = /^\s*([-*+]|\d+[.)])\s+/;
    while (i < lines.length) {
      var line = lines[i];
      if (/^\s*$/.test(line)) { i++; continue; }
      if (/^```/.test(line)) {
        var code = []; i++;
        while (i < lines.length && !/^```/.test(lines[i])) code.push(lines[i++]);
        i++; out.push("<pre><code>" + esc(code.join("\n")) + "</code></pre>"); continue;
      }
      if ((m = line.match(/^(#{1,6})\s+(.*)$/))) {
        var n = Math.max(2, m[1].length); // keep a single h1 per page (SEO)
        out.push("<h" + n + ">" + inline(m[2]) + "</h" + n + ">"); i++; continue;
      }
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push("<hr>"); i++; continue; }
      if (/^>\s?/.test(line)) {
        var q = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ""));
        out.push("<blockquote>" + window.renderMarkdown(q.join("\n")) + "</blockquote>"); continue;
      }
      if (listRe.test(line)) {
        var ordered = /^\s*\d/.test(line), items = [];
        while (i < lines.length && listRe.test(lines[i])) items.push(lines[i++].replace(listRe, ""));
        var tag = ordered ? "ol" : "ul";
        out.push("<" + tag + ">" + items.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</" + tag + ">"); continue;
      }
      var para = [];
      while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#{1,6}\s|```|>)/.test(lines[i]) && !listRe.test(lines[i])) para.push(lines[i++]);
      out.push("<p>" + inline(para.join("\n")).replace(/\n/g, "<br>") + "</p>");
    }
    return out.join("\n");
  };
})();
