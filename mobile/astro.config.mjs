import { defineConfig } from "astro/config";
export default defineConfig({
  build: { inlineStylesheets: "never", format: "file" },
  devToolbar: { enabled: false },
});
