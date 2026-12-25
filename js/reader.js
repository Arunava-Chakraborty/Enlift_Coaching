import * as pdfjsLib from "../vendor/pdfjs/pdf.min.js";
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("../vendor/pdfjs/pdf.worker.min.js", import.meta.url).href;

const E = window.Enlift;
const box = document.getElementById("reader");
const titleEl = document.getElementById("book-title");
const crumb = document.getElementById("crumb-title");
const info = document.getElementById("page-info");
const dl = document.getElementById("book-download");
const slug = new URLSearchParams(location.search).get("book");

async function start() {
  try {
    const d = await (await fetch("content/ebooks.json", { cache: "no-cache" })).json();
    const b = (d.ebooks || []).find((x) => E.slugify(x.title) === slug);
    if (!b) { titleEl.textContent = "E-book not found"; dl.hidden = true; box.hidden = true; return; }
    document.title = b.title + " | Enlift E-books";
    titleEl.textContent = b.title;
    if (crumb) crumb.textContent = b.title;
    dl.href = b.file;

    box.innerHTML = '<p class="muted">Loading pages...</p>';
    const pdf = await pdfjsLib.getDocument(b.file).promise;
    info.textContent = pdf.numPages + (pdf.numPages === 1 ? " page" : " pages");
    box.innerHTML = "";
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.min(box.clientWidth - 16, 880);
    for (let n = 1; n <= pdf.numPages; n++) {          // one page at a time = low memory on phones
      const page = await pdf.getPage(n);
      const base = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: (width / base.width) * dpr });
      const c = document.createElement("canvas");
      c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      c.setAttribute("role", "img");
      c.setAttribute("aria-label", "Page " + n + " of " + pdf.numPages);
      box.appendChild(c);
      await page.render({ canvasContext: c.getContext("2d"), viewport: vp, canvas: c }).promise;
    }
  } catch (err) {
    console.error(err);
    box.innerHTML = '<p class="muted">This e-book could not be displayed here. Please use Download PDF.</p>';
  }
}
start();
