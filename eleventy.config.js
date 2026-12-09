import markdownIt from "markdown-it";

const md = markdownIt({ html: false, breaks: false, linkify: true });

// Rutas de archivos subidos desde el admin (se convierten a .webp al compilar)
const UPLOAD_RE = /^\/assets\/img\/uploads\/.+\.(jpe?g|png)$/i;

export default function (eleventyConfig) {
  // Archivos que se copian tal cual al sitio final
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("admin");
  eleventyConfig.addPassthroughCopy("CNAME");

  eleventyConfig.addGlobalData("generated", () => new Date().toISOString());

  // ---------- filtros ----------
  // Ruta de medios: las fotos subidas como jpg/png se publican como webp
  eleventyConfig.addFilter("media", (src) => {
    if (!src) return "";
    let s = String(src);
    if (UPLOAD_RE.test(s)) s = s.replace(/\.[^./]+$/, ".webp");
    return s.replace(/ /g, "%20");
  });
  // URL con espacios codificados (canonical, sitemap)
  eleventyConfig.addFilter("enc", (url) => String(url).replace(/ /g, "%20"));
  // Markdown -> HTML
  eleventyConfig.addFilter("md", (text) => md.render(String(text || "")));
  // Párrafos de texto plano separados por línea en blanco
  eleventyConfig.addFilter("paragraphs", (text) =>
    String(text || "")
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
  );
  // Líneas de texto plano
  eleventyConfig.addFilter("lines", (text) =>
    String(text || "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
  );
  // Ofusca texto (correo) como entidades HTML
  eleventyConfig.addFilter("obfuscate", (text) =>
    [...String(text)].map((c) => `&#${c.codePointAt(0)};`).join("")
  );
  // Extrae el ID de un enlace de YouTube (o devuelve el ID tal cual)
  eleventyConfig.addFilter("youtubeId", (value) => {
    const v = String(value || "").trim();
    const m =
      v.match(/(?:youtu\.be\/|embed\/|shorts\/|[?&]v=)([\w-]{6,})/) || null;
    return m ? m[1] : v;
  });
  // JSON-LD seguro para incrustar en <script>
  eleventyConfig.addFilter("ld", (obj) =>
    JSON.stringify(obj).replace(/</g, "\\u003c")
  );

  // ---------- colecciones ----------
  // Proyectos publicados agrupados por categoría y ordenados por "orden"
  eleventyConfig.addCollection("proyectosPorCategoria", (api) => {
    const groups = {};
    for (const item of api.getFilteredByTag("proyectos")) {
      if (item.data.publicado === false) continue;
      (groups[item.data.categoria] ||= []).push(item);
    }
    for (const list of Object.values(groups)) {
      list.sort(
        (a, b) =>
          Number(a.data.orden ?? 999) - Number(b.data.orden ?? 999) ||
          String(a.data.title).localeCompare(String(b.data.title), "es")
      );
    }
    return groups;
  });

  return {
    dir: {
      input: "src",
      includes: "_includes",
      data: "_data",
      output: "_site",
    },
    templateFormats: ["njk", "md", "html"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
