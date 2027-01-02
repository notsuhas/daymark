import { pageAt, PAGES } from "../src/home/opener";
import { runnerImport, type Plugin, type PluginOption, type ResolvedConfig } from "vite-plus";

const RENDER = "/src/home/prerender/render.tsx";
const LIVE = "/src/home/live.ts";
const GLYPHS = "/text/glyphs.gen.ts";
const QUOTE_GLYPHS = "/text/serif.gen.ts";
/** Marks the front page's own copies of the drawing code. */
const TAG = "?front";
const PLACE = "<!--home-->";

type TRender = typeof import("../src/home/prerender/render");

/** Puts the finished front page into index.html, and makes it quick to show. */
export function frontPage(): PluginOption {
  return [homePlugin(), stylesPlugin(), addressesPlugin()];
}

/**
 * The panel opens over the front page, so its addresses hold the same file. Any other address gets
 * it too, marked as not found.
 */
function addressesPlugin(): Plugin {
  return {
    name: "daymark:front-page-addresses",
    enforce: "post",
    configureServer({ middlewares }) {
      middlewares.use((request, _, next) => {
        if (pageAt(request.url?.split("?")[0] ?? "")) request.url = "/";

        next();
      });
    },
    generateBundle: {
      order: "post",
      handler(_, bundle) {
        const page = bundle["index.html"];

        if (page?.type !== "asset") return;

        for (const name of [...PAGES, "404"])
          this.emitFile({ type: "asset", fileName: `${name}.html`, source: page.source });
      },
    },
  };
}

/**
 * Moves the styles into the page, so the browser can show it without asking for anything else. Its
 * font loads along with it. One that still comes late waits for the next page, because switching
 * fonts makes the text jump.
 */
function stylesPlugin(): Plugin {
  return {
    name: "daymark:front-page-styles",
    enforce: "post",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, { bundle = {} }) {
        return html.replace(/<link rel="stylesheet"[^>]*href="\/([^"]+)"[^>]*>/, (link, file) => {
          const styles = bundle[file];

          if (styles?.type !== "asset" || typeof styles.source !== "string")
            throw new Error(`The build has no ${file}`);

          const font = /\/assets\/instrument-sans-latin-wght[^)"']+/.exec(styles.source)?.[0];
          const source = styles.source.replaceAll("font-display:swap", "font-display:optional");

          if (!font || source === styles.source) throw new Error("The styles have no font to load");

          delete bundle[file];

          return `<link rel="preload" as="font" type="font/woff2" crossorigin href="${font}"><style>${source}</style>`;
        });
      },
    },
  };
}

/**
 * Turns the front page into HTML and keeps its script small. That script draws real wallpapers,
 * but only needs the letters in them and none of the checks for links.
 */
function homePlugin(): Plugin {
  let config: ResolvedConfig;
  const render = async () => {
    const { module } = await runnerImport<TRender>(config.root + RENDER, {
      root: config.root,
      configFile: false,
      mode: config.mode,
    });

    return module;
  };

  return {
    name: "daymark:front-page-home",
    enforce: "pre",
    configResolved(resolved) {
      config = resolved;
    },
    configureServer({ watcher, ws }) {
      watcher.on("change", (file) => {
        if (/\/src\/(home|content|phone|ui)\//.test(file)) ws.send({ type: "full-reload" });
      });
    },
    async resolveId(source, importer) {
      if (!importer?.endsWith(TAG) && !importer?.endsWith(LIVE)) return undefined;

      const found = await this.resolve(source, importer, { skipSelf: true });

      return found && !found.external ? { id: found.id + TAG, moduleSideEffects: false } : found;
    },
    async load(id) {
      // The front page shows no quotes.
      if (id.endsWith(QUOTE_GLYPHS + TAG)) return "export const SERIF = {};";
      if (!id.endsWith(GLYPHS + TAG)) return undefined;

      const [{ lettersOf }, { module }] = await Promise.all([
        render(),
        runnerImport<Record<"GLYPHS", object>>(id.slice(0, -TAG.length), { configFile: false }),
      ]);
      const letters = lettersOf();
      const glyphs = Object.entries(module.GLYPHS).filter(([char]) => letters.includes(char));

      return `export const GLYPHS = ${JSON.stringify(Object.fromEntries(glyphs))};`;
    },
    transformIndexHtml: {
      order: "pre",
      handler: async (html) => html.replace(PLACE, (await render()).renderHome),
    },
  };
}
