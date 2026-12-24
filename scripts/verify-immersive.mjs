import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const browser = await chromium.launch();
const baseURL = "http://127.0.0.1:3000";
const folder = "artifacts/screenshots/immersive";
await mkdir(folder, { recursive: true });
const errors = [];

async function capture(page, name) {
  await page.evaluate(() => document.fonts.ready.then(() => true));
  await page.screenshot({ path: folder + "/" + name + ".png", animations: "disabled" });
}

async function open(width, extra = {}) {
  const page = await browser.newPage({ baseURL, viewport: { width, height: width < 600 ? 812 : 900 }, hasTouch: width < 800, ...extra });
  page.setDefaultTimeout(12000);
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text().slice(0, 200)); });
  page.on("response", res => { if (res.url().startsWith(baseURL) && res.status() >= 400) errors.push([res.url(),res.status()]); });
  return page;
}

try {
  for (const width of [320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
    const page = await open(width, { reducedMotion: "reduce" });
    const movies = [];
    page.on("request", req => { if (/\.(mp4|webm)$/.test(req.url())) movies.push(req.url()); });
    try {
      await page.goto("/", { waitUntil: "networkidle" });
      const search = page.locator("#recherche-rapide");
      const measures = await page.evaluate(() => {
        const rect = selector => document.querySelector(selector).getBoundingClientRect();
        return {
          top: rect(".qs").top, bottom: rect(".qs-form input").bottom,
          header: rect(".site-header").bottom, copy: rect(".cin-kicker").top,
          controls: rect(".cin-rail").bottom, width: document.documentElement.scrollWidth,
          viewport: innerWidth
        };
      });
      console.log("Layout", width, JSON.stringify(measures));
      assert.ok(measures.width <= width + 1);
      assert.ok(measures.top >= measures.controls - 1);
      assert.ok(measures.header <= measures.copy);
      assert.ok(measures.bottom <= page.viewportSize().height);
      assert.equal(movies.length, 0, "Reduced motion must leave the poster still");
      assert.equal(await page.locator("#simulateur option[value='pk27-village-tonde-nkam']").count(), 0);
      assert.equal(await page.locator(".cin-faq details").count(), 9);
      if (width === 375 || width === 1280) await capture(page, "apres-" + width);
      if (width === 375 || width === 1280) {
        await page.evaluate(() => window.scrollTo({ top: 380, behavior: "instant" }));
        await page.locator(".site-header.is-scrolled").waitFor();
        await page.waitForFunction(() => document.querySelector(".site-header .brand-logo__image")?.currentSrc.includes("ohana-home-logo-white-orange.svg"));
        await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
        await page.locator(".site-header.is-scrolled").waitFor({ state: "detached" });
      }
      const trigger = search.locator(".qs-filter");
      await trigger.click();
      const sheet = page.locator(".qs-sheet[open]");
      await sheet.waitFor();
      await sheet.locator("select[name=access]").selectOption("500");
      await sheet.locator("input[name=surface]").fill("450");
      await sheet.locator("input[name=q]").fill("Douala");
      await sheet.locator("select[name=max]").selectOption("10000");
      await sheet.getByText("Voir 2 terrains", { exact: true }).waitFor();
      const wa = new URL(await sheet.locator("a").getAttribute("href"));
      assert.equal(wa.host, "wa.me");
      assert.match(wa.searchParams.get("text"), /Douala[\s\S]+450 m²/);
      if (width === 375) await capture(page, "filtres-375");
      await page.keyboard.press("Escape");
      await sheet.waitFor({ state: "hidden" });
      await page.waitForFunction(() => document.activeElement?.classList.contains("qs-filter"));
      if (width === 375 || width === 1280) {
        await page.locator(".cin-faq summary").first().press("Enter");
        await page.locator(".cin-faq details[open] p").waitFor();
        const form = page.locator(".cin-visit form");
        assert.equal(await form.evaluate(f => f.checkValidity()), false);
        await form.locator("select").selectOption("missole-pk33");
        const msg = new URL(await form.locator(".visit-chat").getAttribute("href")).searchParams.get("text");
        assert.match(msg, /Missolé PK33/);
        await form.locator("#enquiry-name").fill("Test local");
        await form.locator("#enquiry-contact").fill("accueil-" + width + "@example.invalid");
        await form.locator("#enquiry-visit-slot").fill("Samedi matin");
        const pending = page.waitForResponse(r => r.url() === baseURL + "/api/enquiries" && r.request().method() === "POST");
        await form.locator("button[type=submit]").click();
        const saved = await pending;
        assert.equal(saved.status(), 201);
        assert.equal(saved.request().postDataJSON().landSlug, "missole-pk33");
        await form.getByRole("status").waitFor();
        await search.locator(".qs-location input").fill("Tonde");
        await search.locator(".qs-form button[type=submit]").click();
        await page.waitForURL(/terrains\?q=Tonde/);
        assert.equal(await page.locator(".land-card").count(),1);
        assert.match(await page.locator(".land-card h3").innerText(), /PK27/);
      }
    } catch (e) {
      errors.push([width, e.message]);
      console.error("Journey failed", width, e.message);
      await capture(page, "erreur-" + width);
    } finally { await page.close(); }
  }
  const saver = await open(375);
  await saver.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true, effectiveType: "2g" } }));
  const requests = [];
  saver.on("request", req => { if (/\.(mp4|webm)$/.test(req.url())) requests.push(req.url()); });
  await saver.goto("/", { waitUntil: "networkidle" });
  assert.deepEqual(requests, []);
  assert.equal(await saver.locator(".cin-backdrop video").getAttribute("src"), null);
  await saver.close();

  // A slow connection without a data-saving preference must also keep the poster.
  const slow = await open(375);
  await slow.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: false, effectiveType: "3g" } }));
  await slow.goto("/", { waitUntil: "networkidle" });
  assert.equal(await slow.locator(".cin-backdrop video").getAttribute("src"), null);
  assert.ok(await slow.locator(".cin-backdrop img").first().evaluate(img => img.naturalWidth > 0));
  await slow.close();

  for (const width of [375,1280]) {
    const page = await open(width);
    try {
      await page.goto("/");
      await page.waitForFunction(() => document.querySelector(".cin-backdrop video")?.currentTime > 0);
      const hero = page.locator(".cin-backdrop video");
      console.log("Background", width, await hero.evaluate(v => [v.currentSrc, v.videoWidth, v.duration, v.muted]));
      assert.ok(await hero.evaluate(v => v.muted && v.loop && v.duration >= 10 && v.duration <= 15));
      await page.locator(".cin-pause").click();
      await page.waitForFunction(() => document.querySelector(".cin-backdrop video").paused);
      await page.locator(".cin-pause").click();
      await page.waitForFunction(() => !document.querySelector(".cin-backdrop video").paused);
      await page.locator(".film-hero").click();
      await page.locator(".film-modal[open]").waitFor();
      await page.waitForFunction(() => document.querySelector(".cin-backdrop video").paused);
      await page.waitForFunction(() => document.querySelector(".film-modal video")?.currentTime > 0);
      await page.waitForFunction(() => document.querySelector(".film-modal track")?.readyState === 2);
      await capture(page, "film-" + width);
      await page.keyboard.press("Escape");
      await page.waitForFunction(() => document.activeElement?.classList.contains("film-hero"));
      await page.waitForFunction(() => !document.querySelector(".cin-backdrop video").paused);
      await page.goto("/terrains/missole-pk33", { waitUntil: "networkidle" });
      await page.locator(".film-on-site .film-poster").click();
      await page.locator(".film-modal[open]").waitFor();
      await page.keyboard.press("Escape");
      await page.locator(".film-modal").waitFor({ state:"hidden" });
    } catch (e) {
      errors.push([width,e.message]);
      console.error("Video failed", width, e.message);
      await capture(page,"erreur-film-" + width);
    } finally { await page.close(); }
  }

  // Reference images only. Never submit test enquiries to the public site.
  if (process.env.GITHUB_EVENT_NAME === "pull_request") {
    for (const width of [375,1280]) {
      const page = await browser.newPage({ viewport: { width, height: width === 375 ? 812 : 900 }, reducedMotion:"reduce" });
      try {
        const res = await page.goto("https://ohanahomesci.com/", {waitUntil:"load", timeout:20000});
        if (res?.ok()) await capture(page,"avant-" + width);
      } catch (err) { console.warn("Public comparison unavailable",err.message); }
      finally { await page.close(); }
    }
  }
} finally { await browser.close(); }
assert.deepEqual(errors, []);
console.log("All immersive checks passed");
