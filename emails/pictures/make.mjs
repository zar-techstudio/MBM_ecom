// Makes the email pictures in public/email/ from pictures.html (the site's logo files).
// Needs playwright-core and Chrome: node emails/pictures/make.mjs [path to chrome.exe]
import { chromium } from "playwright-core";
import { fileURLToPath } from "node:url";

const here = new URL(".", import.meta.url);
const out = fileURLToPath(new URL("../../public/email/", here));
const chrome = process.argv[2] || "C:/Program Files/Google/Chrome/Application/chrome.exe";

const browser = await chromium.launch({ executablePath: chrome });
const page = await browser.newPage({ deviceScaleFactor: 2 });
await page.goto(new URL("pictures.html", here).href);
await page.waitForTimeout(500);
await (await page.$("#head")).screenshot({ path: out + "header.jpg", type: "jpeg", quality: 86 });
for (const id of ["pin", "gift", "wa", "ig", "orn"])
  await (await page.$("#" + id)).screenshot({ path: out + id + ".png", omitBackground: true });
await browser.close();
