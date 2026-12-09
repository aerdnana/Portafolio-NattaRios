import categorias from "../../_data/categorias.json" with { type: "json" };

const IMG_RE = /\.(webp|jpe?g|png)$/i;
const porId = (id) => categorias.find((c) => c.id === id);
const paragraphs = (t) =>
  String(t || "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

// Datos comunes a todos los proyectos (src/content/proyectos/*.md)
export default {
  layout: "layouts/proyecto.njk",
  tags: ["proyectos"],
  activeNav: "proyectos",
  bodyClass: "info-body",
  eleventyComputed: {
    // Dirección web del proyecto. Si no se indica "ruta", se arma con la categoría y el nombre del archivo.
    permalink: (data) => {
      if (data.publicado === false) return false;
      const cat = porId(data.categoria);
      if (!cat) throw new Error(`Categoría desconocida "${data.categoria}" en ${data.page.inputPath}`);
      const ruta = String(data.ruta || cat.carpeta + data.page.fileSlug).replace(/^\/+|\/+$/g, "");
      return `/proyectos/${ruta}/index.html`;
    },
    cat: (data) => porId(data.categoria),
    pageTitle: (data) =>
      data.seo?.titulo ||
      `${data.titulo_lista || data.title} - ${porId(data.categoria)?.etiqueta_seo ?? "Proyecto"}`,
    pageDescription: (data) => data.seo?.descripcion || paragraphs(data.descripcion)[0] || "",
    pageImage: (data) => {
      if (data.seo?.imagen) return data.seo.imagen;
      const first = (data.galeria || []).find((g) => g.tipo === "imagen");
      if (first) return first.src;
      if (IMG_RE.test(data.portada || "")) return data.portada;
      return "";
    },
    ldType: () => "CreativeWork",
    hasImages: (data) => (data.galeria || []).some((g) => g.tipo === "imagen"),
    scripts: (data) =>
      (data.galeria || []).some((g) => g.tipo === "imagen") ? ["/assets/js/gallery.min.js"] : [],
  },
};
