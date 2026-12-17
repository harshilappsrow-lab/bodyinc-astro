import { PurgeCSS } from "purgecss";
import fs from "node:fs";

const result = await new PurgeCSS().purge({
  content: ["src/**/*.astro"],
  css: [
    "public/css/normalize.css",
    "public/css/webflow.css",
    "public/css/body-inc-2026-fda0d49e2e19024be00ca86f8.webflow.css",
  ],
  safelist: {
    standard: [
      "w--open",
      "w--current",
      "nav-scrolled",
      "nav-menu-open",
      "top-strip-closed",
      "is-hidden",
      "is-active",
      "is-done",
      "swiper-button-disabled",
    ],
    greedy: [/^swiper/, /^w--/],
  },
  fontFace: true,
  keyframes: true,
  variables: true,
});

let css = result.map((file) => file.css).join("\n");
css = css.replaceAll("../fonts/", "/fonts/");
fs.mkdirSync("src/styles", { recursive: true });
fs.writeFileSync("src/styles/site.css", css);
console.log("bytes", Buffer.byteLength(css));
