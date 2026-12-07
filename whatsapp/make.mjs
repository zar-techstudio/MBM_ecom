// Makes the WhatsApp header pictures in public/whatsapp/ from banners.html (1600 x 836 JPEG each).
// Needs playwright-core and Chrome: node whatsapp/make.mjs [path to chrome.exe]
import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";

const here = new URL(".", import.meta.url);
const out = fileURLToPath(new URL("../public/whatsapp/", here));
const chrome = process.argv[2] || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await chromium.launch({ executablePath: chrome });
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1700, height: 900 } });
await page.goto(new URL("banners.html", here).href);
await page.waitForSelector("body[data-ready]");
await page.waitForTimeout(500);
for (const b of await page.$$(".b")) {
  const id = await b.getAttribute("id");
  await b.screenshot({ path: `${out}${id}.jpg`, type: "jpeg", quality: 88 });
}
await browser.close();
