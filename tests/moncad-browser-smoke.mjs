import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  reducedMotion: "reduce"
});
const pageErrors = [];
page.on("pageerror", error => pageErrors.push(error.stack || error.message));

try {
  const homeResponse = await page.goto("http://127.0.0.1:4173/index.html", { waitUntil: "domcontentloaded" });
  assert(homeResponse?.ok(), "MONCAD welcome page did not return a successful response.");
  assert((await page.title()).includes("MONCAD"), "MONCAD welcome page title is missing.");

  await page.locator("#skipIntro").click();
  await page.locator("#account.show").waitFor({ state: "visible", timeout: 7000 });
  await page.locator("#signupTab").click();
  await page.locator("#nameField").waitFor({ state: "visible", timeout: 3000 });
  await page.locator("#loginTab").click();

  await page.locator("#devAccess").click();
  await page.waitForURL("**/editor.html?devTesting=1", { timeout: 15000 });
  await page.locator("#ribbon").waitFor({ state: "attached", timeout: 15000 });
  await page.locator("#designCanvas").waitFor({ state: "attached", timeout: 15000 });

  const geometry = await page.evaluate(() => {
    if (typeof window.moncadRunGeometryTests !== "function") return null;
    return window.moncadRunGeometryTests();
  });
  assert(geometry, "MONCAD geometry regression suite is not available in the editor.");
  assert.equal(geometry.failed, 0, `Geometry regression failures (${geometry.failed}/${geometry.total}): ${geometry.cases.filter(test => !test.passed).map(test => test.name).join("; ")}`);

  const recognition = await page.evaluate(() => {
    if (typeof window.moncadRunGeometryRecognitionTests !== "function") return null;
    return window.moncadRunGeometryRecognitionTests();
  });
  assert(recognition, "MONCAD geometry recognition tests are not available.");
  assert.equal(recognition.failed, 0, `Geometry recognition failures (${recognition.failed}): ${recognition.tests.filter(test => !test[1]).map(test => test[0]).join("; ")}`);

  await page.waitForTimeout(500);
  assert.equal(pageErrors.length, 0, `Uncaught browser errors:\\n${pageErrors.join("\\n")}`);

  console.log("PASS: welcome page loaded.");
  console.log("PASS: Skip animation opens the account screen.");
  console.log("PASS: Sign Up and Log In tabs switch.");
  console.log("PASS: developer testing access opens editor.html.");
  console.log("PASS: editor ribbon and design canvas are present.");
  console.log(`PASS: geometry regression suite (${geometry.passed}/${geometry.total}).`);
  console.log(`PASS: geometry recognition suite (${recognition.passed}/${recognition.passed + recognition.failed}).`);
  console.log("PASS: no uncaught browser JavaScript errors.");
} finally {
  await browser.close();
}
