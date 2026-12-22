import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";

const live = process.argv.includes("--production");
const baseURL = live ? "https://ohanahomesci.com" : "http://127.0.0.1:3000";
const folder = "artifacts/screenshots/" + (live ? "public" : "preview");
const pk = "/terrains/pk27-village-tonde-nkam";
const widths = [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const routes = [
  "/", "/terrains", pk, "/terrains/mangoule-pk36", "/terrains/mfou",
  "/terrains/eloumdem-2-yaounde", "/agence", "/agence/le-promoteur", "/contact",
  "/articles", "/articles/comparer-deux-terrains", "/articles/preparer-une-visite",
  "/articles/organiser-un-echange-a-distance", "/evenements", "/podcast", "/diaspora", "/realisations",
];
const browser = await chromium.launch();
const failures = [];
await mkdir(folder, { recursive: true });
console.log("Client checks", baseURL);

async function open(page, path) {
  const res = await page.goto(path, { waitUntil: "load", timeout: 45000 });
  assert.equal(res?.status(), 200, path);
  assert.equal(new URL(page.url()).pathname, path.split("?")[0], path);
  await page.locator("h1:visible").first().waitFor();
  if (path === "/" || path.startsWith("/terrains")) await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready.then(() => true));
  if (!path.includes("?")) {
    const canonical = await page.locator('link[rel="canonical"]').first().getAttribute("href");
    assert.equal(new URL(canonical).pathname, path);
    assert.ok((await page.title()).trim());
    for (const tag of ['meta[name="description"]', 'meta[property="og:image"]', 'meta[name="twitter:card"]']) {
      assert.ok(await page.locator(tag).first().getAttribute("content"), path + " " + tag);
    }
  }
  await checkWidth(page, path);
  console.log(res.status(), path, page.viewportSize().width);
}

async function checkWidth(page, path) {
  const excess = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(excess <= 1, path + " overflow " + excess + "px at " + page.viewportSize().width);
}

async function checkCatalog(page) {
  assert.equal(await page.locator(".land-card").count(), 10);
  assert.equal(await page.locator("#simulateur option[value='pk27-village-tonde-nkam']").count(), 0);
  assert.equal(await page.locator(".land-card__illustration").count(), 9);
  const trigger = page.getByRole("button", { name: "Filtres", exact: true });
  if (await trigger.isVisible()) {
    await trigger.click();
    await page.locator("dialog.filter-sheet").waitFor();
    await page.keyboard.press("Escape");
    await page.locator("dialog.filter-sheet").waitFor({ state: "hidden" });
    await page.waitForFunction(() => document.activeElement?.getAttribute("aria-haspopup") === "dialog");
  }
}

async function checkGallery(page) {
  assert.match(await page.locator(".land-price").innerText(), /prix non communiqué/i);
  assert.equal(await page.locator("#simulateur").count(), 0);
  if (page.viewportSize().width === 375) {
    const stage = page.locator(".land-gallery__stage");
    await stage.evaluate(element => {
      const point = clientX => new Touch({ identifier: 1, target: element, clientX, clientY: 80 });
      element.dispatchEvent(new TouchEvent("touchstart", { bubbles: true, touches: [point(240)] }));
      element.dispatchEvent(new TouchEvent("touchend", { bubbles: true, changedTouches: [point(80)] }));
    });
    await page.waitForFunction(() => document.querySelector(".land-gallery__counter")?.textContent.trim() === "2 / 4");
  }
  const thumbs = page.locator(".land-gallery__thumbnails button");
  assert.equal(await thumbs.count(), 4);
  const names = ["aerial-01", "access-road-01", "aerial-02", "aerial-03"];
  for (const [index, name] of names.entries()) {
    await thumbs.nth(index).click();
    await page.waitForFunction(n => {
      const image = document.querySelector(".land-gallery__main-image");
      return image?.src.includes(n + ".jpg") && image.naturalWidth > 0;
    }, name);
  }
  await page.locator(".land-gallery__expand").click();
  await page.locator(".land-gallery__lightbox").waitFor();
  await page.keyboard.press("ArrowLeft");
  await page.getByText("3 / 4", { exact: true }).last().waitFor();
  await page.keyboard.press("Escape");
  await page.locator(".land-gallery__lightbox").waitFor({ state: "detached" });
  await page.waitForFunction(() => document.activeElement?.classList.contains("land-gallery__expand"));
  assert.match(await page.locator("#enquiry-request").inputValue(), /PK27/);
  const url = new URL(await page.locator(".detail-aside a[href*='wa.me']").first().getAttribute("href"));
  assert.match(url.searchParams.get("text"), /PK27/);
  assert.ok(await page.locator(".similar-lands .land-card").count() > 0);
  assert.equal(await page.locator('.similar-lands a[href="' + pk + '"]').count(), 0);
}

async function checkSimulator(page) {
  const sim = page.locator("#simulateur");
  await sim.locator("summary").click();
  const amount = sim.locator("input");
  const price = Number((await sim.locator("option:checked").textContent()).split("·").pop().replace(/\D/g, ""));
  assert.ok(price > 0);
  for (const bad of ["", "-1", "0", "0.5", "1", "999999999999"]) {
    await amount.fill(bad);
    await sim.locator("#estimate-error").waitFor();
    assert.equal(await sim.locator("a").count(), 0);
  }
  await amount.fill(String(500 * price));
  const result = sim.locator('[aria-live="polite"] strong');
  assert.equal((await result.innerText()).replace(/\s/g, ""), "500m²");
  await sim.getByRole("button", { name: "Par superficie" }).click();
  await amount.fill("250");
  assert.equal((await result.innerText()).replace(/\s/g, ""), String(price * 250) + "FCFA");
  const message = new URL(await sim.locator("a").getAttribute("href")).searchParams.get("text");
  assert.match(message, /Mangoulé/i);
  assert.match(message, /estimation/);
  assert.match(await page.locator("figcaption").first().innerText(), /Illustration/);
  await checkWidth(page, "simulation");
}

async function checkVisit(page) {
  const form = page.locator(".enquiry-form");
  assert.equal(await form.evaluate(f => f.checkValidity()), false);
  assert.match(await form.locator("#enquiry-request").inputValue(), /Mangoulé/);
  if (live) return;
  await form.locator("#enquiry-name").fill("Test local");
  await form.locator("#enquiry-contact").fill("test@example.invalid");
  await form.locator("#enquiry-slot").fill("Samedi matin");
  assert.equal(new URL(page.url()).origin, "http://127.0.0.1:3000");
  // The application deduplicates enquiries within one calendar minute.
  const seconds = new Date().getUTCSeconds();
  if (seconds >= 45) await wait((61 - seconds) * 1000);
  const response = page.waitForResponse(res => res.url() === baseURL + "/api/enquiries" && res.request().method() === "POST");
  await form.locator("button[type=submit]").click();
  const saved = await response;
  assert.equal(saved.status(), 201);
  const submitted = saved.request().postDataJSON();
  assert.equal(submitted.landSlug, "mangoule-pk36");
  await form.locator('[role="status"]').waitFor();
  assert.match(await form.locator('[role="status"]').textContent(), /reste à confirmer/);

  // Only the disposable CI checkout may receive test POSTs on a second process.
  if (process.env.GITHUB_ACTIONS !== "true") return;
  const second = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3017"], {
    stdio: "inherit",
  });
  try {
    const target = "http://127.0.0.1:3017/api/enquiries";
    const send = payload => fetch(target, {
      method: "POST", redirect: "error", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    for (let attempt = 0; attempt < 30; attempt++) {
      assert.equal(second.exitCode, null);
      if (await fetch("http://127.0.0.1:3017/", { redirect: "error" }).then(r => r.ok).catch(() => false)) break;
      await wait(200);
    }
    assert.equal((await send({})).status, 400);
    const duplicate = await send(submitted);
    assert.equal(duplicate.status, 409);
    assert.match((await duplicate.json()).message, /déjà/);
    console.log("Local enquiry: 201, invalid input: 400, duplicate in a fresh server process with the same storage: 409");
  } finally {
    second.kill();
  }
}

try {
  for (const width of widths) {
    const page = await browser.newPage({ baseURL, viewport: { width, height: 900 }, reducedMotion: "reduce", hasTouch: width <= 768 });
    page.setDefaultTimeout(10000);
    page.on("pageerror", e => failures.push([width, page.url(), e.message]));
    page.on("console", msg => {
      if (msg.type() === "error") failures.push([width, page.url(), msg.text().slice(0, 170)]);
    });
    page.on("response", res => {
      if (res.url().startsWith(baseURL + "/") && res.status() >= 400) failures.push([width, res.url(), res.status()]);
    });
    try {
      const full = width === 375 || width === 1280;
      const paths = full ? routes : ["/", "/terrains", pk, "/terrains/mangoule-pk36"];
      for (const path of paths) {
        await open(page, path);
        if (path === "/") {
          await page.locator(".footer").waitFor({ state: "attached" });
          assert.ok(await page.locator('link[rel="manifest"]').count());
          assert.ok(await page.locator('link[rel*="icon"]').count());
          assert.equal(await page.locator('.skip-link[href="#contenu-principal"]').count(), 1);
          const dots = page.locator(".hero-carousel__dots button");
          assert.equal(await dots.count(), 5);
          await dots.nth(1).click();
          await page.waitForFunction(() => document.querySelectorAll(".hero-carousel__dots button")[1]?.getAttribute("aria-current") === "true");
          const targets = await dots.evaluateAll(buttons => buttons.every(b => b.offsetWidth >= 44 && b.offsetHeight >= 44));
          assert.ok(targets, "Carousel hit areas");
          if (width === 375) {
            await page.locator(".menu-btn").click();
            await page.locator("#mobile-navigation").waitFor();
            await page.keyboard.press("Escape");
            await page.locator("#mobile-navigation").waitFor({ state: "hidden" });
          }
        }
        if (path === "/articles") {
          await page.locator("#guides-title").waitFor();
          assert.ok(await page.locator('a[href^="/articles/"]').count() >= 3);
        }
        if (path === "/terrains") await checkCatalog(page);
        if (full || [320, 430, 768, 1920].includes(width)) {
          await page.screenshot({ path: folder + "/" + (path.slice(1).replaceAll("/", "-") || "accueil") + "-" + width + ".png", fullPage: true });
        }
        if (path === pk) await checkGallery(page);
        if (path === "/terrains/mangoule-pk36") {
          await checkSimulator(page);
          if (width === 375) await checkVisit(page);
        }
      }
      if (full) {
        await open(page, "/terrains");
        const field = page.locator('input[name="q"]:visible').first();
        await field.fill("mangoule");
        await field.press("Enter");
        await page.waitForURL(/q=mangoule/);
        await page.waitForFunction(() => document.querySelectorAll(".land-card").length === 1);
        assert.match(await page.locator(".land-card h3").innerText(), /Mangoulé/);
        await open(page, "/terrains?region=Centre&view=map");
        await page.locator(".catalog-map").waitFor();
        assert.equal(await page.locator(".land-card").count(), 4);
        await open(page, "/terrains?q=OH-010");
        assert.equal(await page.locator(".land-card").count(), 1);
        await open(page, "/terrains?max=5000");
        assert.equal(await page.locator('.land-card a[href="' + pk + '"]').count(), 0);
        await open(page, "/terrains?q=aucunresultatxyz");
        await page.locator(".empty").waitFor();
        await page.locator('.catalog-toolbar a[href="/terrains"]').first().click();
        await page.waitForFunction(() => document.querySelectorAll(".land-card").length === 10);
      }
      console.log("OK", width, "catalogue, filtres, PK27, clavier, WhatsApp, simulation");
    } catch (error) {
      console.error("Failed at", width, page.url(), error.message);
      failures.push([width, page.url(), error.message]);
      await page.screenshot({ path: folder + "/failure-" + width + ".png" }).catch(() => {});
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
}
assert.deepEqual(failures, []);
console.log("All client checks passed", baseURL);
