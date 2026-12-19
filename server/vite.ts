import { aliases } from "../shared/profile";
import { storage } from "./storage";
import { portfolioHtml, publishedArticleHtml } from "./portfolio-html";
import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer, createLogger } from "vite";
import { type Server } from "http";
import viteConfig from "../vite.config";
import { nanoid } from "nanoid";

const viteLogger = createLogger();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      },
    },
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        __dirname,
        "..",
        "client",
        "index.html",
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`,
      );
      const writing = url.split("?")[0];
      const editorialPage = writing === "/blog" || writing.startsWith("/blog/") ? portfolioHtml(template, writing) : undefined;
      if (editorialPage) return res.type("html").send(editorialPage);
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  const template = fs.readFileSync(path.join(distPath, "index.html"), "utf8");
  app.get("/blog/:slug",async (req,res,next)=>{
    try {
      const editorialPage=portfolioHtml(template,req.path);
      if (editorialPage) return res.type("html").send(editorialPage);
      const article=await storage.getArticleBySlug(req.params.slug);
      const html=article && publishedArticleHtml(template,article);
      if(html) return res.type("html").send(html);
    } catch { /* The reader can also load linked articles through the existing client. */ }
    next();
  });
  app.use((req,res,next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (aliases[req.path]) return res.redirect(301,aliases[req.path]);
    const html = portfolioHtml(template,req.path);
    if (html) return res.type("html").send(html);
    next();
  });
  app.use(express.static(distPath, {
    setHeaders(res, filePath) {
      const relativePath = path.relative(distPath, filePath);
      if (relativePath.startsWith("assets" + path.sep) && /-[\w-]{8}\.[\w]+$/.test(path.basename(filePath))) {
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      }
    },
  }));

  // fall through to index.html if the file doesn't exist
  app.use("*", (req, res) => {
    if (!(req.originalUrl.split("?")[0] === "/admin" || /^\/blog\/[^/]+$/.test(req.originalUrl.split("?")[0]))) res.status(404);
    if (res.statusCode === 404) res.setHeader("X-Robots-Tag", "noindex");
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
