import "dotenv/config";

import fs from "node:fs";
import path from "node:path";
import { createKitchenApp } from "./app.js";

const isDevelopment = process.argv[2] === "dev";
const port = Number(process.env.PORT || 3000);
const app = createKitchenApp(process.env, { isDevelopment });

if (isDevelopment) {
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    configFile: path.resolve(process.cwd(), "vite.config.ts"),
    server: { middlewareMode: true },
    appType: "spa"
  });
  app.use(vite.middlewares);
} else {
  const distDirectory = path.resolve(process.cwd(), "dist");
  const indexFile = path.join(distDirectory, "index.html");

  if (!fs.existsSync(indexFile)) {
    throw new Error("The production build is missing. Run npm run build before npm start.");
  }

  const { default: express } = await import("express");
  app.use(express.static(distDirectory, {
    index: false,
    setHeaders(response, filePath) {
      if (filePath.endsWith("sw.js") || filePath.endsWith("index.html")) {
        response.setHeader("Cache-Control", "no-cache");
      }
    }
  }));

  app.use((request, response, next) => {
    if (request.method !== "GET" || request.path.startsWith("/api/")) return next();
    response.sendFile(indexFile);
  });
}

app.listen(port, "0.0.0.0", () => {
  console.log(`Buurtboerderij keukenapp draait op poort ${port}.`);
});
