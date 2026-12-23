// Puts the rendered page into dist/index.html so it reads without JavaScript.
import { readFileSync, writeFileSync } from "node:fs";
import { createElement, StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "../node_modules/.ssr/App.js";

const file = new URL("../dist/index.html", import.meta.url);
const html = readFileSync(file, "utf8");
const slot = '<div id="root"></div>';
if (!html.includes(slot)) throw new Error("prerender: root element not found in dist/index.html");
const body = renderToString(createElement(StrictMode, null, createElement(App)));
writeFileSync(file, html.replace(slot, () => `<div id="root">${body}</div>`));
console.log(`prerendered ${body.length} characters`);
