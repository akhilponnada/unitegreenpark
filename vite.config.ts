// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  nitro: {
    // Cloudflare Workers. Nitro generates the wrangler config (.output/server/wrangler.json) from this,
    // so `npx wrangler deploy` after `vite build` deploys exactly what is declared here.
    preset: "cloudflare-module",
    cloudflare: {
      deployConfig: true,
      nodeCompat: true,
      wrangler: {
        name: "unitegreenpark",
        compatibility_date: "2026-12-01",
        observability: { enabled: true },
        workers_dev: true,
        preview_urls: false,
        // Cloudflare Email Sending (replaces SMTP): admin notification + submitter confirmation
        send_email: [{ name: "EMAIL" }],
        routes: [{ pattern: "eoi.unitegreenpark.com", custom_domain: true }],
      },
    },
  },
});
