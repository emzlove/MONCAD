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

  const roomCheck = await page.evaluate(() => {
    const fields = {
      length: document.getElementById("roomLength"),
      width: document.getElementById("roomWidth"),
      wallHeight: document.getElementById("wallHeight"),
      wallThickness: document.getElementById("wallThickness")
    };
    const createButton = document.getElementById("createRoom");
    if (Object.values(fields).some(field => !field) || !createButton) {
      return {
        available: false,
        missing: Object.entries(fields).filter(([, field]) => !field).map(([name]) => name).concat(createButton ? [] : ["createRoom button"]),
        url: location.href,
        title: document.title,
        rightpanelExists: !!document.getElementById("rightpanel"),
        createSectionExists: !!document.getElementById("moncadCreateNewDrawing"),
        createModalExists: !!document.getElementById("moncadCreateDrawingModal"),
        workflowToggleExists: !!document.getElementById("moncad2DWorkflowToggle"),
        bodyText: (document.body?.innerText || "").slice(0, 700)
      };
    }
    fields.length.value = "10";
    fields.width.value = "10";
    fields.wallHeight.value = "2.8";
    fields.wallThickness.value = "15";
    createButton.click();
    const room = elements.find(item => item && item.type === "room");
    if (!room) return { available: true, created: false };
    const walls = Array.isArray(room.wallSegments) ? room.wallSegments : [];
    const dimensions = elements.filter(item => item && item.type === "dimension" && item.roomId === room.id);
    const wallLengths = walls.map(wall => Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1) / SCALE);
    return {
      available: true,
      created: true,
      widthMetres: room.width / SCALE,
      depthMetres: room.height / SCALE,
      area: room.area,
      wallHeight: room.wallHeight,
      wallThickness: room.wallThickness,
      wallCount: walls.length,
      wallLengths,
      dimensions: dimensions.length,
      wallsLinked: walls.every(wall => wall.roomId === room.id && wall.connected === true)
    };
  });
  console.log("DEBUG room creation controls:", JSON.stringify(roomCheck));
  assert(roomCheck.available, `Room creation controls are unavailable: ${JSON.stringify(roomCheck)}`);
  assert(roomCheck.created, "10 m × 10 m test room was not created.");
  assert.equal(roomCheck.widthMetres, 10, "Room clear width is not 10 m.");
  assert.equal(roomCheck.depthMetres, 10, "Room clear depth is not 10 m.");
  assert.equal(roomCheck.area, 100, "Room area is not 100 m².");
  assert.equal(roomCheck.wallHeight, 2.8, "Wall height is not 2.80 m.");
  assert.equal(roomCheck.wallThickness, 0.15, "Wall thickness is not 0.15 m.");
  assert.equal(roomCheck.wallCount, 4, "Room does not have four topology wall segments.");
  assert(roomCheck.wallLengths.every(length => Math.abs(length - 10) < 1e-7), "One or more generated walls are not 10 m long.");
  assert.equal(roomCheck.dimensions, 4, "Room did not receive four associative perimeter dimensions.");
  assert(roomCheck.wallsLinked, "Generated wall segments are not linked to the parent room.");

  await page.waitForTimeout(500);
  assert.equal(pageErrors.length, 0, `Uncaught browser errors:\\n${pageErrors.join("\\n")}`);

  console.log("PASS: welcome page loaded.");
  console.log("PASS: Skip animation opens the account screen.");
  console.log("PASS: Sign Up and Log In tabs switch.");
  console.log("PASS: developer testing access opens editor.html.");
  console.log("PASS: editor ribbon and design canvas are present.");
  console.log(`PASS: geometry regression suite (${geometry.passed}/${geometry.total}).`);
  console.log(`PASS: geometry recognition suite (${recognition.passed}/${recognition.passed + recognition.failed}).`);
  console.log("PASS: live editor created a 10 m × 10 m room with 2.80 m walls, 0.15 m thickness, four connected wall segments, and four dimensions.");
  console.log("PASS: no uncaught browser JavaScript errors.");
} finally {
  await browser.close();
}
