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

  await page.waitForFunction(
    () => window.MONCAD_TOOL_REGISTRY &&
      window.MONCAD_TOOL_REGISTRY.list({ studio: "fashion" }).length >= 15,
    null,
    { timeout: 10000 }
  );
  const registryCheck = await page.evaluate(() => {
    const registry = window.MONCAD_TOOL_REGISTRY;
    if (!registry) return null;
    const records = registry.list();
    return {
      summary: registry.summary(),
      architecture: records.filter(item => item.studio === "architecture").length,
      fashion: records.filter(item => item.studio === "fashion").length,
      shared: records.filter(item => item.studio === "shared").length,
      ribbonButtons: document.querySelectorAll("#ribbon .rtool[data-tool-id]").length,
      buttonsWithRegistryMetadata: document.querySelectorAll("#ribbon .rtool[data-tool-implementation][data-tool-studio][data-tool-category]").length
    };
  });
  assert(registryCheck, "MONCAD central tool registry did not load.");
  assert(registryCheck.summary.total >= 220,
    `Central registry is missing expected ribbon and studio entries: ${JSON.stringify(registryCheck)}`);
  assert(registryCheck.architecture >= 150,
    `Architecture command inventory is incomplete: ${JSON.stringify(registryCheck)}`);
  assert(registryCheck.fashion >= 15,
    `Fashion Studio controls were not discovered: ${JSON.stringify(registryCheck)}`);
  assert(registryCheck.buttonsWithRegistryMetadata > 0,
    `Ribbon buttons are missing central registry metadata: ${JSON.stringify(registryCheck)}`);
  console.log("PASS: central tool registry loaded and indexed Architecture, Fashion and shared workspace controls.");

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

  page.once("dialog", dialog => dialog.accept());
  const roomCheck = await page.evaluate(() => {
    const ids = ["sbLength", "sbWidth", "sbHeight", "sbThickness", "sbPartition", "sbUnits", "sbGenerate"];
    const missing = ids.filter(id => !document.getElementById(id));
    if (missing.length) {
      return {
        available: false,
        missing,
        url: location.href,
        createSectionExists: !!document.getElementById("moncadCreateNewDrawing"),
        createModalExists: !!document.getElementById("moncadCreateDrawingModal"),
        smartBuilderExists: !!document.getElementById("moncadSmartBuilder")
      };
    }
    document.getElementById("sbUnits").value = "m";
    document.getElementById("sbLength").value = "10";
    document.getElementById("sbWidth").value = "10";
    document.getElementById("sbHeight").value = "2.8";
    document.getElementById("sbThickness").value = "0.15";
    document.getElementById("sbPartition").value = "0.10";
    document.getElementById("sbGenerate").click();
    const shell = elements.find(item => item && item.type === "room" && item.moncadGeneratedShell);
    if (!shell) {
      return {
        available: true,
        created: false,
        report: document.getElementById("sbReport")?.textContent || ""
      };
    }
    const walls = Array.isArray(shell.wallSegments) ? shell.wallSegments : [];
    const dimensions = elements.filter(item => item && item.type === "dimension" && item.roomId === shell.id);
    const rooms = elements.filter(item => item && item.type === "room" && item.moncadGeneratedRoom);
    return {
      available: true,
      created: true,
      widthMetres: shell.width / SCALE,
      depthMetres: shell.height / SCALE,
      area: shell.area,
      wallHeight: shell.wallHeight,
      wallThickness: shell.wallThickness,
      wallCount: walls.length,
      wallLengths: walls.map(wall => Math.hypot(wall.x2 - wall.x1, wall.y2 - wall.y1) / SCALE),
      dimensions: dimensions.length,
      dimensionKeys: dimensions.map(item => item.id.replace("dimension-" + shell.id + "-", "")),
      uniqueDimensionIds: new Set(dimensions.map(item => item.id)).size === dimensions.length,
      wallsLinked: walls.every(wall => wall.roomId === shell.id && wall.connected === true),
      generatedRoomCount: rooms.length
    };
  });
  assert(roomCheck.available, `Smart Builder controls are unavailable: ${JSON.stringify(roomCheck)}`);
  assert(roomCheck.created, `Smart Builder did not generate the test building: ${JSON.stringify(roomCheck)}`);
  assert.equal(roomCheck.widthMetres, 10, "Building envelope length is not 10 m.");
  assert.equal(roomCheck.depthMetres, 10, "Building envelope width is not 10 m.");
  assert.equal(roomCheck.area, 100, "Building envelope area is not 100 m².");
  assert.equal(roomCheck.wallHeight, 2.8, "External wall height is not 2.80 m.");
  assert.equal(roomCheck.wallThickness, 0.15, "External wall thickness is not 0.15 m.");
  assert.equal(roomCheck.wallCount, 4, "Building envelope does not have four topology wall segments.");
  assert(roomCheck.wallLengths.every(length => Math.abs(length - 10) < 1e-7), "One or more envelope walls are not 10 m long.");
  assert.equal(roomCheck.dimensions, 16, "Building envelope should have 16 wall-chain and overall dimensions (four per side).");
  const expectedDimensionKeys = [
    "top-left-wall", "top-clear-length", "top-right-wall", "top-overall",
    "bottom-left-wall", "bottom-clear-length", "bottom-right-wall", "bottom-overall",
    "left-top-wall", "left-clear-depth", "left-bottom-wall", "left-overall",
    "right-top-wall", "right-clear-depth", "right-bottom-wall", "right-overall"
  ];
  assert(roomCheck.uniqueDimensionIds, "Building envelope dimension IDs are not unique.");
  assert(expectedDimensionKeys.every(key => roomCheck.dimensionKeys.includes(key)), "One or more wall-chain or overall dimension labels are missing.");
  assert(roomCheck.wallsLinked, "Generated envelope wall segments are not linked to the parent building.");

  const wallProtectionCheck = await page.evaluate(() => {
    const shell = elements.find(item => item && item.type === "room" && item.moncadGeneratedShell);
    if (!shell || !Array.isArray(shell.wallSegments) || shell.wallSegments.length !== 4) {
      return { available: false, reason: "Generated shell or four wall segments are missing." };
    }
    const originalTool = currentTool;
    const originalEndpoints = shell.wallSegments.map(wall => ({
      id: wall.id, x1: wall.x1, y1: wall.y1, x2: wall.x2, y2: wall.y2
    }));
    const jointChecks = shell.wallSegments.map((wall, index) => {
      const next = shell.wallSegments[(index + 1) % shell.wallSegments.length];
      return Math.hypot(wall.x2 - next.x1, wall.y2 - next.y1) < 1e-7;
    });
    const hitChecks = [];
    const hitDetails = [];
    const selectionProbe = (() => {
      moncadActivateAdvancedTool("trim");
      const wallProbes = shell.wallSegments.map((wall, index) => {
        const pointProbes = [0.2, 0.35, 0.5, 0.65, 0.8].map(t => {
          const local = { x: wall.x1 + (wall.x2-wall.x1)*t, y: wall.y1 + (wall.y2-wall.y1)*t };
          const world = moncadTransformSourcePoint(shell, local);
          const hit = moncadFindRoomWallAtPoint(world) || findElementAtPoint(world);
          const a = moncadTransformSourcePoint(shell, { x: wall.x1, y: wall.y1 });
          const b = moncadTransformSourcePoint(shell, { x: wall.x2, y: wall.y2 });
          const dx = b.x-a.x, dy = b.y-a.y, len2 = dx*dx+dy*dy;
          const u = len2 ? Math.max(0,Math.min(1,((world.x-a.x)*dx+(world.y-a.y)*dy)/len2)) : 0;
          const expectedDistance = Math.hypot(world.x-(a.x+u*dx),world.y-(a.y+u*dy));
          const threshold = Math.max(8/Math.max(Number(viewScale)||1,0.01),
            (Number(wall.wallThickness)||0.15)*SCALE/2+4/Math.max(Number(viewScale)||1,0.01));
          return { t, world, hitId: hit && hit.id || null, hitType: hit && hit.type || null,
            hosted: !!(hit && moncadIsRoomHostedWall(hit)), expectedDistance, threshold,
            segmentType: wall.type, roomIsInElements: elements.includes(shell) };
        });
        return { wallId: wall.id, pointProbes };
      });
      return {
        currentTool,
        activeModifyTool: moncadPart11State.activeModifyTool,
        geometryStage: moncadPart11State.geometryModifyStage,
        wallProbes,
        selectableWallCount: wallProbes.filter(probe =>
          probe.pointProbes.some(point => point.hitId === probe.wallId && point.hosted)
        ).length
      };
    })();
    const trimBlocked = [];
    const extendBlocked = [];
    try {
      moncadActivateAdvancedTool("trim");
      shell.wallSegments.forEach((wall, index) => {
        const midpoint = moncadTransformSourcePoint(shell, {
          x: (wall.x1 + wall.x2) / 2,
          y: (wall.y1 + wall.y2) / 2
        });
        /* Use the actual child wall object created by Smart Builder. The
           editor attaches this same owner reference when a room wall is selected. */
        wall.parentRoom = shell;
        const hostedWall = wall;
        hitChecks.push(moncadIsRoomHostedWall(hostedWall));
        const before = { x1: wall.x1, y1: wall.y1, x2: wall.x2, y2: wall.y2 };
        const boundary = { type: "line", x: midpoint.x, y: midpoint.y - 100, x2: midpoint.x, y2: midpoint.y + 100 };
        const trimResult = moncadApplyLineBoundaryOperations("trim", [boundary], hostedWall, midpoint);
        trimBlocked.push(trimResult.changed === false &&
          /parent room/i.test(trimResult.message || ""));
        const extendBoundary = {
          type: "line",
          x: midpoint.x + 100, y: midpoint.y - 100,
          x2: midpoint.x + 100, y2: midpoint.y + 100
        };
        const extendResult = moncadApplyLineBoundaryOperations("extend", [extendBoundary], hostedWall, midpoint);
        extendBlocked.push(extendResult.changed === false &&
          /parent room/i.test(extendResult.message || ""));
        const unchanged = wall.x1 === before.x1 && wall.y1 === before.y1 &&
          wall.x2 === before.x2 && wall.y2 === before.y2;
        trimBlocked[trimBlocked.length - 1] = trimBlocked[trimBlocked.length - 1] && unchanged;
        extendBlocked[extendBlocked.length - 1] = extendBlocked[extendBlocked.length - 1] && unchanged;
      });
      return {
        available: true,
        wallCount: shell.wallSegments.length,
        hitCount: hitChecks.filter(Boolean).length,
        hitDetails,
        selectionProbe,
        connectedJoints: jointChecks.filter(Boolean).length,
        trimBlockedCount: trimBlocked.filter(Boolean).length,
        extendBlockedCount: extendBlocked.filter(Boolean).length,
        allGeometryUnchanged: shell.wallSegments.every((wall, index) => {
          const before = originalEndpoints[index];
          return wall.id === before.id && wall.x1 === before.x1 && wall.y1 === before.y1 &&
            wall.x2 === before.x2 && wall.y2 === before.y2;
        })
      };
    } finally {
      currentTool = originalTool;
      moncadCancelAdvancedTool(false);
      renderCanvas();
    }
  });
  assert(wallProtectionCheck.available, `Generated wall protection test unavailable: ${JSON.stringify(wallProtectionCheck)}`);
  assert.equal(wallProtectionCheck.wallCount, 4, "Expected four generated wall objects.");
  assert.equal(wallProtectionCheck.hitCount, 4, `Generated child wall recognition failed: ${JSON.stringify(wallProtectionCheck.selectionProbe)}`);
  assert.equal(wallProtectionCheck.selectionProbe.selectableWallCount, 4, `Active TRIM did not resolve all four generated child walls: ${JSON.stringify(wallProtectionCheck.selectionProbe)}`);
  assert.equal(wallProtectionCheck.connectedJoints, 4, "Generated wall endpoints do not form four connected joints.");
  assert.equal(wallProtectionCheck.trimBlockedCount, 4, "TRIM did not safely block every generated room wall.");
  assert.equal(wallProtectionCheck.extendBlockedCount, 4, "EXTEND did not safely block every generated room wall.");
  assert(wallProtectionCheck.allGeometryUnchanged, "A generated room wall changed during the protection checks.");

  const pointerTarget = await page.evaluate(() => {
    window.__moncadPointerTestRestore = {
      objectSnap: moncadObjectSnap,
      snapEnabled: snapEnabled
    };
    moncadObjectSnap = function(point) { return null; };
    snapEnabled = false;
    const shell = elements.find(item => item && item.type === "room" && item.moncadGeneratedShell);
    const wall = shell.wallSegments[1];
    const world = moncadTransformSourcePoint(shell, {
      x: wall.x1 + (wall.x2-wall.x1)*0.35,
      y: wall.y1 + (wall.y2-wall.y1)*0.35
    });
    const rect = document.getElementById("designCanvas").getBoundingClientRect();
    return {
      x: rect.left + viewOffsetX + world.x*viewScale,
      y: rect.top + viewOffsetY + world.y*viewScale
    };
  });
  await page.evaluate(() => moncadActivateAdvancedTool("trim"));
  await page.mouse.click(pointerTarget.x, pointerTarget.y);
  const trimPointerStatus = await page.locator("#moncadAdvancedStatus").textContent();
  assert.match(trimPointerStatus || "", /controlled by its parent room/i,
    `Real TRIM pointer interaction did not reject a generated connected wall: ${trimPointerStatus}`);
  await page.evaluate(() => moncadActivateAdvancedTool("extend"));
  await page.mouse.click(pointerTarget.x, pointerTarget.y);
  const extendPointerStatus = await page.locator("#moncadAdvancedStatus").textContent();
  assert.match(extendPointerStatus || "", /controlled by its parent room/i,
    `Real EXTEND pointer interaction did not reject a generated connected wall: ${extendPointerStatus}`);
  await page.evaluate(() => {
    moncadCancelAdvancedTool(false);
    if (window.__moncadPointerTestRestore) {
      moncadObjectSnap = window.__moncadPointerTestRestore.objectSnap;
      snapEnabled = window.__moncadPointerTestRestore.snapEnabled;
      delete window.__moncadPointerTestRestore;
    }
  });
  console.log("PASS: real canvas pointer clicks route generated room walls through TRIM and EXTEND protection.");

  const freeGeometry = await page.evaluate(() => {
    window.__moncadFreeGeometryRestore = { objectSnap: moncadObjectSnap, snapEnabled };
    moncadObjectSnap = function(point) { return null; };
    snapEnabled = false;
    const canvas = document.getElementById("designCanvas");
    const rect = canvas.getBoundingClientRect();
    const centerX = (rect.width/2-viewOffsetX)/viewScale;
    const centerY = (rect.height/2-viewOffsetY)/viewScale;
    const x = centerX - 50, y = centerY + 30;
    const trimBoundary = { id:"browser-free-trim-boundary", type:"line", x:x+100, y:y-50, x2:x+100, y2:y+50 };
    const trimTarget = { id:"browser-free-trim-target", type:"line", x:x, y:y, x2:x+200, y2:y };
    const trimDimension = { id:"browser-free-trim-dimension", type:"dimension", sourceId:trimTarget.id,
      x1:x, y1:y, x2:x+100, y2:y, offsetX:0, offsetY:20, label:formatMeasurement(100) };
    const extendBoundary = { id:"browser-free-extend-boundary", type:"line", x:x+180, y:y+130-50, x2:x+180, y2:y+130+50 };
    const extendTarget = { id:"browser-free-extend-target", type:"line", x:x, y:y+130, x2:x+100, y2:y+130 };
    const extendDimension = { id:"browser-free-extend-dimension", type:"dimension", sourceId:extendTarget.id,
      x1:x, y1:y+130, x2:x+100, y2:y+130, offsetX:0, offsetY:20, label:formatMeasurement(100) };
    elements.push(trimBoundary,trimTarget,trimDimension,extendBoundary,extendTarget,extendDimension);
    renderCanvas();
    const client = p => ({ x:rect.left+viewOffsetX+p.x*viewScale, y:rect.top+viewOffsetY+p.y*viewScale });
    return {
      trimBoundary:client({x:x+100,y:y-25}),
      trimTarget:client({x:x+150,y:y}),
      extendBoundary:client({x:x+180,y:y+105}),
      extendTarget:client({x:x+90,y:y+130}),
      bounds: { left:rect.left, top:rect.top, right:rect.right, bottom:rect.bottom, width:rect.width, height:rect.height },
      x,y
    };
  });
  const freeTargetProbe = await page.evaluate(clientPoint => {
    const point = getCanvasPoint({clientX:clientPoint.x,clientY:clientPoint.y});
    const hit = findElementAtPoint(point);
    const top=document.elementFromPoint(clientPoint.x,clientPoint.y); return { point, hitId:hit&&hit.id||null, hitType:hit&&hit.type||null, currentTool, topTag:top&&top.tagName||null, topId:top&&top.id||null,
      rect:(()=>{const r=document.getElementById("designCanvas").getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height};})() };
  }, freeGeometry.trimTarget);
  await page.evaluate(() => moncadActivateAdvancedTool("trim"));
  await page.mouse.click(freeGeometry.trimBoundary.x, freeGeometry.trimBoundary.y);
  const trimBoundaryStage = await page.evaluate(() => ({
    stage: moncadPart11State.geometryModifyStage,
    status: document.getElementById("moncadAdvancedStatus")?.textContent || "",
    point: getCanvasPoint({clientX: window.__lastPointerClientX || 0, clientY: window.__lastPointerClientY || 0})
  }));
  assert.equal(trimBoundaryStage.stage, "target",
    `Real canvas click did not select the TRIM boundary: ${JSON.stringify(trimBoundaryStage)}`);
  await page.mouse.click(freeGeometry.trimTarget.x, freeGeometry.trimTarget.y);
  let freeTrim = await page.evaluate(() => {
    const item=elements.find(element=>element&&element.id==="browser-free-trim-target");
    const dimension=elements.find(element=>element&&element.id==="browser-free-trim-dimension");
    return item?{x:item.x,y:item.y,x2:item.x2,y2:item.y2,status:document.getElementById("moncadAdvancedStatus")?.textContent||"",
      dimension:dimension?{sourceId:dimension.sourceId,label:dimension.label,needsReview:!!dimension.needsReview}:null}:null;
  });
  assert(freeTrim, "TRIM removed the target line instead of replacing it.");
  assert(Math.abs(freeTrim.x-freeGeometry.x)<1e-6 &&
    Math.abs(freeTrim.x2-(freeGeometry.x+100))<1e-6,
    `TRIM did not retain the clicked side of the free line: ${JSON.stringify(freeTrim)}`);
  assert(freeTrim.dimension && freeTrim.dimension.sourceId==="browser-free-trim-target" && !freeTrim.dimension.needsReview && freeTrim.dimension.label===await page.evaluate(()=>formatMeasurement(100)), `TRIM did not preserve the linked dimension on the retained segment: ${JSON.stringify(freeTrim.dimension)}`);
  await page.evaluate(() => undo());
  const trimUndo = await page.evaluate(() => {
    const item=elements.find(element=>element&&element.id==="browser-free-trim-target");
    return item?{x:item.x,x2:item.x2}:null;
  });
  assert(trimUndo && Math.abs(trimUndo.x-freeGeometry.x)<1e-6 &&
    Math.abs(trimUndo.x2-(freeGeometry.x+200))<1e-6,
    "Undo did not restore the original free line after TRIM.");
  await page.evaluate(() => redo());
  const trimRedo = await page.evaluate(() => {
    const item=elements.find(element=>element&&element.id==="browser-free-trim-target");
    return item?{x:item.x,x2:item.x2}:null;
  });
  assert(trimRedo && Math.abs(trimRedo.x-freeGeometry.x)<1e-6 &&
    Math.abs(trimRedo.x2-(freeGeometry.x+100))<1e-6,
    "Redo did not reapply the free-line TRIM.");
  await page.evaluate(() => moncadActivateAdvancedTool("extend"));
  await page.mouse.click(freeGeometry.extendBoundary.x, freeGeometry.extendBoundary.y);
  const extendBoundaryStage = await page.evaluate(() => ({
    stage: moncadPart11State.geometryModifyStage,
    status: document.getElementById("moncadAdvancedStatus")?.textContent || ""
  }));
  assert.equal(extendBoundaryStage.stage, "target",
    `Real canvas click did not select the EXTEND boundary: ${JSON.stringify(extendBoundaryStage)}`);
  await page.mouse.click(freeGeometry.extendTarget.x, freeGeometry.extendTarget.y);
  let freeExtend = await page.evaluate(() => {
    const item=elements.find(element=>element&&element.id==="browser-free-extend-target");
    const dimension=elements.find(element=>element&&element.id==="browser-free-extend-dimension");
    return item?{x:item.x,y:item.y,x2:item.x2,y2:item.y2,status:document.getElementById("moncadAdvancedStatus")?.textContent||"",
      dimension:dimension?{sourceId:dimension.sourceId,label:dimension.label,needsReview:!!dimension.needsReview}:null}:null;
  });
  assert(freeExtend && Math.abs(freeExtend.x2-(freeGeometry.x+180))<1e-6,
    `EXTEND did not reach the selected boundary: ${JSON.stringify(freeExtend)}`);
  assert(freeExtend.dimension && freeExtend.dimension.sourceId==="browser-free-extend-target" && !freeExtend.dimension.needsReview && freeExtend.dimension.label===await page.evaluate(()=>formatMeasurement(100)), `EXTEND did not preserve the existing measured dimension: ${JSON.stringify(freeExtend.dimension)}`);
  await page.evaluate(() => undo());
  const extendUndo = await page.evaluate(() => {
    const item=elements.find(element=>element&&element.id==="browser-free-extend-target");
    return item?{x2:item.x2}:null;
  });
  assert(extendUndo && Math.abs(extendUndo.x2-(freeGeometry.x+100))<1e-6,
    "Undo did not restore the original free line after EXTEND.");
  await page.evaluate(() => redo());
  const extendRedo = await page.evaluate(() => {
    const item=elements.find(element=>element&&element.id==="browser-free-extend-target");
    return item?{x2:item.x2}:null;
  });
  assert(extendRedo && Math.abs(extendRedo.x2-(freeGeometry.x+180))<1e-6,
    "Redo did not reapply the free-line EXTEND.");
  const modifyEdgeCases = await page.evaluate(() => {
    const line=(id,x1,y1,x2,y2)=>({id,type:"line",x:x1,y:y1,x2,y2});
    const target=line("edge-target",0,0,200,0);
    const click={x:150,y:0};
    const parallel=moncadApplyLineBoundaryOperations("trim",[line("parallel",0,20,200,20)],target,click);
    const collinear=moncadApplyLineBoundaryOperations("trim",[line("collinear",20,0,180,0)],target,click);
    const endpointTouch=moncadApplyLineBoundaryOperations("trim",[line("endpoint",200,-20,200,20)],target,click);
    const nearestTrim=moncadApplyLineBoundaryOperations("trim",[
      line("far-trim",80,-20,80,20),line("near-trim",120,-20,120,20)
    ],target,click);
    const noHit=moncadApplyLineBoundaryOperations("extend",[
      line("miss",240,20,260,30)
    ],line("extend-target",100,0,200,0),{x:190,y:0});
    const nearestExtend=moncadApplyLineBoundaryOperations("extend",[
      line("near-extend",240,-20,240,20),line("far-extend",280,-20,280,20)
    ],line("extend-target-nearest",100,0,200,0),{x:190,y:0});
    return {
      parallel:{changed:parallel.changed,message:parallel.message},
      collinear:{changed:collinear.changed,message:collinear.message},
      endpointTouch:{changed:endpointTouch.changed,message:endpointTouch.message},
      nearestTrim:{changed:nearestTrim.changed,x:nearestTrim.replacement?.x,x2:nearestTrim.replacement?.x2,boundaryId:nearestTrim.boundary?.id},
      noHit:{changed:noHit.changed,message:noHit.message},
      nearestExtend:{changed:nearestExtend.changed,x:nearestExtend.replacement?.x,x2:nearestExtend.replacement?.x2,boundaryId:nearestExtend.boundary?.id}
    };
  });
  assert.equal(modifyEdgeCases.parallel.changed,false, `Parallel TRIM should be rejected: ${JSON.stringify(modifyEdgeCases.parallel)}`);
  assert.equal(modifyEdgeCases.collinear.changed,false, `Collinear TRIM should be rejected as ambiguous: ${JSON.stringify(modifyEdgeCases.collinear)}`);
  assert.equal(modifyEdgeCases.endpointTouch.changed,false, `Endpoint-touch TRIM should not remove geometry: ${JSON.stringify(modifyEdgeCases.endpointTouch)}`);
  assert.equal(modifyEdgeCases.nearestTrim.boundaryId,"near-trim", `TRIM did not choose the nearest clicked-away boundary: ${JSON.stringify(modifyEdgeCases.nearestTrim)}`);
  assert(Math.abs(modifyEdgeCases.nearestTrim.x2-120)<1e-6, `Nearest-boundary TRIM produced the wrong endpoint: ${JSON.stringify(modifyEdgeCases.nearestTrim)}`);
  assert.equal(modifyEdgeCases.noHit.changed,false, `EXTEND should reject a boundary that misses the target path: ${JSON.stringify(modifyEdgeCases.noHit)}`);
  assert.equal(modifyEdgeCases.nearestExtend.boundaryId,"near-extend", `EXTEND did not choose the nearest boundary beyond the selected endpoint: ${JSON.stringify(modifyEdgeCases.nearestExtend)}`);
  assert(Math.abs(modifyEdgeCases.nearestExtend.x2-240)<1e-6, `Nearest-boundary EXTEND produced the wrong endpoint: ${JSON.stringify(modifyEdgeCases.nearestExtend)}`);
  console.log("PASS: TRIM / EXTEND edge cases reject parallel, collinear, endpoint-touch and no-hit geometry, and choose the nearest valid boundary.");

  const dimensionRefresh = await page.evaluate(() => {
    const source={id:"browser-dimension-refresh-source",type:"line",x:0,y:0,x2:100,y2:0};
    const dimension={id:"browser-dimension-refresh",type:"dimension",sourceId:source.id,
      _moncadSourceT1:0,_moncadSourceT2:1,x1:0,y1:0,x2:100,y2:0,
      offsetX:0,offsetY:20,label:formatMeasurement(100)};
    elements.push(source,dimension);
    source.x2=150;
    const updated=refreshDimensionsForSource(source);
    const afterLength=dimension.label;
    const afterEnd={x:dimension.x2,y:dimension.y2};
    source.y2=50;
    refreshDimensionsForSource(source);
    return {updated,afterLength,afterEnd,rotatedLabel:dimension.label,
      rotatedEnd:{x:dimension.x2,y:dimension.y2}};
  });
  assert.equal(dimensionRefresh.updated,1,"Dimension refresh did not update its linked line.");
  assert.equal(dimensionRefresh.afterLength,await page.evaluate(()=>formatMeasurement(150)),
    `Dimension label did not refresh after a line length change: ${JSON.stringify(dimensionRefresh)}`);
  assert(Math.abs(dimensionRefresh.afterEnd.x-150)<1e-6&&Math.abs(dimensionRefresh.afterEnd.y)<1e-6,
    `Dimension endpoint did not follow the edited source line: ${JSON.stringify(dimensionRefresh)}`);
  assert.equal(dimensionRefresh.rotatedLabel,await page.evaluate(()=>formatMeasurement(Math.hypot(150,50))),
    `Dimension label did not refresh after an angled geometry change: ${JSON.stringify(dimensionRefresh)}`);
  assert(Math.abs(dimensionRefresh.rotatedEnd.x-150)<1e-6&&Math.abs(dimensionRefresh.rotatedEnd.y-50)<1e-6,
    `Dimension endpoint did not follow the angled source line: ${JSON.stringify(dimensionRefresh)}`);
  console.log("PASS: associative dimensions refresh their endpoints and measured labels after source-line length and angle changes.");

  const roomDimensionRefresh = await page.evaluate(() => {
    const room={id:"browser-room-dimension-refresh",type:"room",x:0,y:0,width:100,height:50,rotation:0};
    const dimensions=[
      {id:"room-dim-top",type:"dimension",roomId:room.id,x1:0,y1:0,x2:100,y2:0,offsetX:0,offsetY:-20,label:formatMeasurement(100)},
      {id:"room-dim-right",type:"dimension",roomId:room.id,x1:100,y1:0,x2:100,y2:50,offsetX:20,offsetY:0,label:formatMeasurement(50)},
      {id:"room-dim-bottom",type:"dimension",roomId:room.id,x1:100,y1:50,x2:0,y2:50,offsetX:0,offsetY:20,label:formatMeasurement(100)},
      {id:"room-dim-left",type:"dimension",roomId:room.id,x1:0,y1:50,x2:0,y2:0,offsetX:-20,offsetY:0,label:formatMeasurement(50)}
    ];
    elements=[room,...dimensions];
    room.width=150;room.height=80;
    const resizeUpdated=refreshDimensionsForSource(room);
    const resized=dimensions.map(item=>({x1:item.x1,y1:item.y1,x2:item.x2,y2:item.y2,label:item.label}));
    room.rotation=90;
    const rotateUpdated=refreshDimensionsForSource(room);
    const rotated=dimensions.map(item=>({x1:item.x1,y1:item.y1,x2:item.x2,y2:item.y2,
      label:item.label,offsetX:item.offsetX,offsetY:item.offsetY}));
    return {initialCount:dimensions.length,resizeUpdated,rotateUpdated,resized,rotated};
  });

  const breakDimensionCheck = await page.evaluate(() => {
    const source={id:"browser-break-dimension-source",type:"line",x:0,y:0,x2:100,y2:0};
    const makeDimension=(id,x1,x2)=>({id,type:"dimension",sourceId:source.id,
      x1,y1:0,x2,y2:0,offsetX:0,offsetY:20,label:formatMeasurement(x2-x1)});
    const left=makeDimension("browser-break-dim-left",10,30);
    const right=makeDimension("browser-break-dim-right",70,90);
    const acrossGap=makeDimension("browser-break-dim-gap",20,80);
    elements.push(source,left,right,acrossGap);
    const result=moncadBreakLineEntity(source,{x:40,y:0},{x:60,y:0});
    if(result.changed)moncadReassociateBrokenDimensions(source.id,result.replacements);
    const outcome={
      changed:result.changed,
      pieces:result.replacements?.map(piece=>({id:piece.id,x:piece.x,x2:piece.x2})),
      left:{sourceId:left.sourceId,status:left.associationStatus,label:left.label},
      right:{sourceId:right.sourceId,status:right.associationStatus,label:right.label},
      acrossGap:{sourceId:acrossGap.sourceId,status:acrossGap.associationStatus,label:acrossGap.label,needsReview:acrossGap.needsReview}
    };
    elements=elements.filter(item=>![source,left,right,acrossGap].includes(item));
    return outcome;
  });
  assert.equal(breakDimensionCheck.changed,true,`BREAK did not create retained segments: ${JSON.stringify(breakDimensionCheck)}`);
  assert.equal(breakDimensionCheck.pieces.length,2,`BREAK should preserve two outside segments: ${JSON.stringify(breakDimensionCheck)}`);
  assert.equal(breakDimensionCheck.left.sourceId,breakDimensionCheck.pieces[0].id,
    `Left retained dimension was not reassociated: ${JSON.stringify(breakDimensionCheck)}`);
  assert.equal(breakDimensionCheck.right.sourceId,breakDimensionCheck.pieces[1].id,
    `Right retained dimension was not reassociated: ${JSON.stringify(breakDimensionCheck)}`);
  assert.equal(breakDimensionCheck.left.status,"associative");
  assert.equal(breakDimensionCheck.right.status,"associative");
  assert.equal(breakDimensionCheck.acrossGap.sourceId,undefined,
    `A dimension spanning removed geometry must not remain attached: ${JSON.stringify(breakDimensionCheck)}`);
  assert.equal(breakDimensionCheck.acrossGap.status,"detached-after-break-review");
  assert.equal(breakDimensionCheck.acrossGap.label,"REVIEW");
  assert.equal(breakDimensionCheck.acrossGap.needsReview,true);
  console.log("PASS: BREAK reattaches dimensions to retained segments and flags dimensions crossing removed geometry for review.");

  const joinDimensionCheck = await page.evaluate(() => {
    const first={id:"browser-join-dim-first",type:"line",x:0,y:0,x2:50,y2:0};
    const second={id:"browser-join-dim-second",type:"line",x:50,y:0,x2:100,y2:0};
    const firstDimension={id:"browser-join-dim-a",type:"dimension",sourceId:first.id,
      x1:10,y1:0,x2:40,y2:0,offsetX:0,offsetY:18,label:formatMeasurement(30)};
    const secondDimension={id:"browser-join-dim-b",type:"dimension",sourceId:second.id,
      x1:60,y1:0,x2:90,y2:0,offsetX:0,offsetY:18,label:formatMeasurement(30)};
    elements.push(first,second,firstDimension,secondDimension);
    const result=moncadJoinLineEntities(first,second,1e-7);
    if(result.changed)moncadReassociateJoinedDimensions([first.id,second.id],result.replacement);
    const outcome={
      changed:result.changed,
      replacement:result.replacement&&{id:result.replacement.id,x:result.replacement.x,x2:result.replacement.x2},
      first:{sourceId:firstDimension.sourceId,t1:firstDimension._moncadSourceT1,t2:firstDimension._moncadSourceT2,label:firstDimension.label},
      second:{sourceId:secondDimension.sourceId,t1:secondDimension._moncadSourceT1,t2:secondDimension._moncadSourceT2,label:secondDimension.label}
    };
    elements=elements.filter(item=>![first,second,firstDimension,secondDimension].includes(item));
    return outcome;
  });
  assert.equal(joinDimensionCheck.changed,true,`JOIN failed to combine the two test segments: ${JSON.stringify(joinDimensionCheck)}`);
  assert.equal(joinDimensionCheck.replacement.x,0);
  assert.equal(joinDimensionCheck.replacement.x2,100);
  assert.equal(joinDimensionCheck.first.sourceId,joinDimensionCheck.replacement.id);
  assert.equal(joinDimensionCheck.second.sourceId,joinDimensionCheck.replacement.id);
  assert(Math.abs(joinDimensionCheck.first.t1-0.1)<1e-7&&Math.abs(joinDimensionCheck.first.t2-0.4)<1e-7,
    `JOIN changed the first measured sub-range: ${JSON.stringify(joinDimensionCheck)}`);
  assert(Math.abs(joinDimensionCheck.second.t1-0.6)<1e-7&&Math.abs(joinDimensionCheck.second.t2-0.9)<1e-7,
    `JOIN changed the second measured sub-range: ${JSON.stringify(joinDimensionCheck)}`);
  console.log("PASS: JOIN preserves both dimensions' measured sub-ranges on the combined line.");

  await page.evaluate(() => {
    moncadCancelAdvancedTool(false);
    if(window.__moncadFreeGeometryRestore){
      moncadObjectSnap=window.__moncadFreeGeometryRestore.objectSnap;
      snapEnabled=window.__moncadFreeGeometryRestore.snapEnabled;
      delete window.__moncadFreeGeometryRestore;
    }
  });
  console.log("PASS: free-line TRIM and EXTEND execute through real canvas mouse clicks; undo and redo restore both operations.");
  console.log("PASS: four actual Smart Builder wall objects reject independent TRIM and EXTEND; all four joints remain connected and wall endpoints remain unchanged.");
  assert(roomCheck.generatedRoomCount > 0, "Smart Builder did not generate any internal rooms.");


  // Exercise OFFSET, FILLET and CHAMFER through real canvas pointer events.
  async function prepareCornerCase(kind) {
    return page.evaluate(kind => {
      const canvas=document.getElementById("designCanvas"),r=canvas.getBoundingClientRect();
      const cx=(r.width/2-viewOffsetX)/viewScale,cy=(r.height/2-viewOffsetY)/viewScale;
      const y=cy+(kind==="offset"?-120:kind==="chamfer"?120:0);
      const line=(id,x,y,x2,y2)=>({id,type:"line",x,y,x2,y2,width:x2-x,height:y2-y,layer:activeLayer||"0"});
      const dim=(id,sourceId,x1,y1,x2,y2)=>({id,type:"dimension",sourceId,x1,y1,x2,y2,offsetX:0,offsetY:18,label:formatMeasurement(Math.hypot(x2-x1,y2-y1))});
      const out={kind,corner:{x:cx,y},ids:[]};
      if(kind==="offset"){
        const source=line("browser-offset-source",cx-80,y,cx+80,y);
        const d=dim("browser-offset-dimension",source.id,cx-80,y,cx+80,y);
        elements.push(d,source);out.ids=[source.id,d.id];
        out.clicks=[{x:cx,y},{x:cx,y:y-40}];
        document.getElementById("moncadOffsetDistance").value="25";
      }else{
        const a=line("browser-"+kind+"-first",cx-100,y,cx+100,y);
        const b=line("browser-"+kind+"-second",cx,y-100,cx,y+100);
        const da=dim("browser-"+kind+"-first-dim",a.id,cx-100,y,cx+100,y);
        const db=dim("browser-"+kind+"-second-dim",b.id,cx,y-100,cx,y+100);
        elements.push(da,db,a,b);out.ids=[a.id,b.id,da.id,db.id];
        out.clicks=[{x:cx+50,y},{x:cx,y:y+50}];
        if(kind==="fillet")document.getElementById("moncadFilletRadius").value="20";
        if(kind==="chamfer"){
          document.getElementById("moncadChamferDistance1").value="20";
          document.getElementById("moncadChamferDistance2").value="20";
        }
      }
      renderCanvas();
      out.client=out.clicks.map(p=>({x:r.left+viewOffsetX+p.x*viewScale,y:r.top+viewOffsetY+p.y*viewScale}));
      return out;
    },kind);
  }

  async function runUndoRedo(kind, ids, validate) {
    const after=await page.evaluate(({kind,ids})=>{
      const get=id=>elements.find(e=>e&&e.id===id);
      const len=e=>e?Math.hypot(e.x2-e.x,e.y2-e.y):null;
      if(kind==="offset"){
        const d=get(ids[1]),copies=elements.filter(e=>e&&e.name==="Line Offset");
        return {source:!!get(ids[0]),dimensionSource:d&&d.sourceId,copies:copies.length,
          copy:copies.length?{x:copies[copies.length-1].x,y:copies[copies.length-1].y}:null};
      }
      const op=elements.find(e=>e&&e.id&&e.id.startsWith(kind==="fillet"?"fillet-":"chamfer-"));
      return {first:get(ids[0])&&{id:get(ids[0]).id,length:len(get(ids[0]))},
        second:get(ids[1])&&{id:get(ids[1]).id,length:len(get(ids[1]))},
        d1:get(ids[2])&&{sourceId:get(ids[2]).sourceId,label:get(ids[2]).label},
        d2:get(ids[3])&&{sourceId:get(ids[3]).sourceId,label:get(ids[3]).label},
        operation:op&&{id:op.id,type:op.type,radius:op.radius,length:len(op)}};
    },{kind,ids});
    assert(validate(after),"Unexpected "+kind.toUpperCase()+" result: "+JSON.stringify(after));
    const historyBeforeUndo=await page.evaluate(ids=>({undoCount:undoHistory.length,redoCount:redoHistory.length,
      top:undoHistory.length?JSON.parse(undoHistory[undoHistory.length-1]).elements.map(e=>e&&e.id).filter(Boolean).slice(-12):[],
      expectedId:ids[0],status:document.getElementById("toolStatus")?.textContent||""}),ids);
    await page.keyboard.press("Control+z");
    const undone=await page.evaluate(({kind,ids})=>{
      const get=id=>elements.find(e=>e&&e.id===id);
      if(kind==="offset")return {source:!!get(ids[0]),copy:elements.some(e=>e&&e.name==="Line Offset")};
      const d1=get(ids[2]),d2=get(ids[3]);
      return {first:!!get(ids[0]),second:!!get(ids[1]),d1:d1&&d1.sourceId,d2:d2&&d2.sourceId,
        op:elements.some(e=>e&&e.id&&e.id.startsWith(kind==="fillet"?"fillet-":"chamfer-"))};
    },{kind,ids});
    if(kind==="offset")assert(undone.source&&!undone.copy,"OFFSET undo failed: "+JSON.stringify({undone,historyBeforeUndo,afterUndo:await page.evaluate(()=>({undoCount:undoHistory.length,redoCount:redoHistory.length,ids:elements.map(e=>e&&e.id).filter(Boolean).slice(-15),status:document.getElementById("toolStatus")?.textContent||""}))}));
    else{
      assert(undone.first&&undone.second&&!undone.op,"Undo failed for "+kind+": "+JSON.stringify(undone));
      assert.equal(undone.d1,ids[0]);assert.equal(undone.d2,ids[1]);
    }
    await page.keyboard.press("Control+y");
    const redone=await page.evaluate(({kind,ids})=>{
      const get=id=>elements.find(e=>e&&e.id===id);
      if(kind==="offset")return {source:!!get(ids[0]),copy:elements.some(e=>e&&e.name==="Line Offset")};
      const first=get(ids[0]),second=get(ids[1]),d1=get(ids[2]),d2=get(ids[3]);
      const length=e=>e?Math.hypot(e.x2-e.x,e.y2-e.y):null;
      return {first:first&&{length:length(first)},second:second&&{length:length(second)},
        d1Label:d1&&d1.label,d2Label:d2&&d2.label,
        op:elements.some(e=>e&&e.id&&e.id.startsWith(kind==="fillet"?"fillet-":"chamfer-"))};
    },{kind,ids});
    if(kind==="offset")assert(redone.source&&redone.copy,"OFFSET redo failed: "+JSON.stringify(redone));
    else{
      assert(redone.first&&redone.second&&redone.op&&
        Math.abs(redone.first.length-120)<1e-5&&Math.abs(redone.second.length-120)<1e-5,
        "Redo failed for "+kind+": "+JSON.stringify(redone));
      assert.equal(redone.d1Label,"REVIEW");assert.equal(redone.d2Label,"REVIEW");
    }
    return after;
  }

  const offsetCase=await prepareCornerCase("offset");
  await page.evaluate(()=>moncadActivateAdvancedTool("offset"));
  await page.mouse.click(offsetCase.client[0].x,offsetCase.client[0].y);
  await page.mouse.click(offsetCase.client[1].x,offsetCase.client[1].y);
  await runUndoRedo("offset",offsetCase.ids,r=>r.source&&r.copies===1&&
    Math.abs(r.copy.y-(offsetCase.corner.y-25))<1e-5&&r.dimensionSource===offsetCase.ids[0]);
  console.log("PASS: OFFSET real mouse clicks, parallel distance, dimension preservation, undo and redo.");

  const filletCase=await prepareCornerCase("fillet");
  await page.evaluate(()=>moncadActivateAdvancedTool("fillet"));
  await page.mouse.click(filletCase.client[0].x,filletCase.client[0].y);
  await page.mouse.click(filletCase.client[1].x,filletCase.client[1].y);
  await runUndoRedo("fillet",filletCase.ids,r=>r.operation&&r.operation.type==="filletArc"&&
    Math.abs(r.operation.radius-20)<1e-7&&r.first&&r.second&&
    Math.abs(r.first.length-120)<1e-5&&Math.abs(r.second.length-120)<1e-5&&
    r.d1?.label==="REVIEW"&&r.d2?.label==="REVIEW");
  console.log("PASS: FILLET real mouse clicks, tangent radius, retained lengths, dimension rebinding, undo and redo.");

  const chamferCase=await prepareCornerCase("chamfer");
  await page.evaluate(()=>moncadActivateAdvancedTool("chamfer"));
  await page.mouse.click(chamferCase.client[0].x,chamferCase.client[0].y);
  await page.mouse.click(chamferCase.client[1].x,chamferCase.client[1].y);
  await runUndoRedo("chamfer",chamferCase.ids,r=>r.operation&&r.operation.type==="line"&&
    r.first&&r.second&&Math.abs(r.first.length-120)<1e-5&&
    Math.abs(r.second.length-120)<1e-5&&Math.abs(r.operation.length-Math.sqrt(800))<1e-5&&
    r.d1?.label==="REVIEW"&&r.d2?.label==="REVIEW");
  console.log("PASS: CHAMFER real mouse clicks, 20-by-20 bevel, retained lengths, dimension rebinding, undo and redo.");
  await page.evaluate(()=>moncadCancelAdvancedTool(false));

  const circuitCheck = await page.evaluate(() => {
    const originalElements = elements.slice();
    const originalUndo = undoHistory.slice();
    const originalRedo = redoHistory.slice();
    const projectName = document.getElementById("projectName");
    const originalProjectName = projectName ? projectName.value : "";
    const storageKey = "moncad-project-MONCAD Project";
    try {
      elements.splice(0, elements.length);
      undoHistory.splice(0, undoHistory.length);
      redoHistory.splice(0, redoHistory.length);
      elements.push(
        { id: "test-room-circuit", type: "room", name: "Test Bedroom" },
        { id: "test-switch-circuit", type: "electrical", electricalKind: "switch",
          name: "Test Switch", roomId: "test-room-circuit", x: 100, y: 100, connectedLightIds: [] },
        { id: "test-light-circuit", type: "electrical", electricalKind: "ceiling-light",
          name: "Test Ceiling Light", roomId: "test-room-circuit", x: 180, y: 100 },
        { id: "test-light-circuit-2", type: "electrical", electricalKind: "wall-light",
          name: "Test Wall Light", roomId: "test-room-circuit", x: 220, y: 100 }
      );
      const switchSelect = document.getElementById("moncadCircuitSwitch");
      const lightSelect = document.getElementById("moncadCircuitLight");
      const referenceInput = document.getElementById("moncadCircuitReference");
      switchSelect.innerHTML = '<option value="test-switch-circuit">Test Switch</option>';
      lightSelect.innerHTML = '<option value="test-light-circuit">Test Ceiling Light</option>';
      switchSelect.value = "test-switch-circuit";
      lightSelect.value = "test-light-circuit";
      referenceInput.value = "L1";
      moncadConnectSwitchToLight();
      const linked = moncadGetCircuitConnections();
      if (linked.length !== 1 || linked[0].circuit !== "L1") throw new Error("Connect did not create the expected L1 logical link.");
      const rowInput = { value: "L2", focus() {} };
      moncadUpdateCircuitReference("test-switch-circuit", "test-light-circuit", rowInput);
      if (moncadGetCircuitConnections()[0]?.circuit !== "L2") throw new Error("Circuit reference edit did not update the schedule.");
      undo();
      if (moncadGetCircuitConnections()[0]?.circuit !== "L1") throw new Error("Undo did not restore the previous circuit reference.");
      redo();
      if (moncadGetCircuitConnections()[0]?.circuit !== "L2") throw new Error("Redo did not restore the edited circuit reference.");
      moncadDisconnectSwitchFromLight("test-switch-circuit", "test-light-circuit");
      if (moncadGetCircuitConnections().length !== 0) throw new Error("Disconnect did not remove the logical link.");
      undo();
      if (moncadGetCircuitConnections().length !== 1) throw new Error("Undo did not restore the disconnected link.");
      redo();
      if (moncadGetCircuitConnections().length !== 0) throw new Error("Redo did not reapply disconnect.");
      referenceInput.value = "L3";
      moncadConnectSwitchToLight();
      if (moncadGetCircuitConnections()[0]?.circuit !== "L3") throw new Error("Reconnect did not create the final saved link.");
      lightSelect.innerHTML = '<option value="test-light-circuit-2">Test Wall Light</option>';
      lightSelect.value = "test-light-circuit-2";
      moncadConnectSwitchToLight();
      const finalConnections = moncadGetCircuitConnections();
      if (finalConnections.length !== 2 || finalConnections.some(item => item.circuit !== "L3"))
        throw new Error("Second light did not join the same L3 circuit group before saving.");
      saveProject();
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      const savedSwitch = saved?.elements?.find(item => item.id === "test-switch-circuit");
      const savedLight = saved?.elements?.find(item => item.id === "test-light-circuit");
      const savedLight2 = saved?.elements?.find(item => item.id === "test-light-circuit-2");
      if (!savedSwitch || !savedSwitch.connectedLightIds?.includes("test-light-circuit") ||
          !savedSwitch.connectedLightIds?.includes("test-light-circuit-2") ||
          savedSwitch.connectedLightIds.length !== 2 || savedSwitch.circuitRef !== "L3" ||
          savedLight?.circuitRef !== "L3" || savedLight2?.circuitRef !== "L3") {
        throw new Error("Saved project did not preserve both grouped lighting relationships. Saved keys: " + Object.keys(saved || {}).join(", ") + "; switch: " + JSON.stringify(savedSwitch) + "; lights: " + JSON.stringify([savedLight,savedLight2]));
      }
      // Verify a real project-data round trip, not only the localStorage JSON shape.
      elements.splice(0, elements.length);
      importProjectData(saved);
      const reopenedConnections = moncadGetCircuitConnections();
      const reopenedSwitch = elements.find(item => item.id === "test-switch-circuit");
      const reopenedLight = elements.find(item => item.id === "test-light-circuit");
      const reopenedLight2 = elements.find(item => item.id === "test-light-circuit-2");
      if (reopenedConnections.length !== 2 || reopenedConnections.some(item => item.circuit !== "L3") ||
          !reopenedSwitch?.connectedLightIds?.includes("test-light-circuit") ||
          !reopenedSwitch?.connectedLightIds?.includes("test-light-circuit-2") ||
          reopenedLight?.circuitRef !== "L3" || reopenedLight2?.circuitRef !== "L3") {
        throw new Error("Imported project did not restore both L3 switch-to-light relationships.");
      }
      localStorage.removeItem(storageKey);
      return { ok: true, connect: true, edit: true, disconnect: true, undoRedo: true, saveMetadata: true, importRoundTrip: true };
    } catch (error) {
      return { ok: false, error: error.stack || error.message };
    } finally {
      elements.splice(0, elements.length, ...originalElements);
      undoHistory.splice(0, undoHistory.length, ...originalUndo);
      redoHistory.splice(0, redoHistory.length, ...originalRedo);
      if (projectName) projectName.value = originalProjectName;
      renderCanvas();
      renderMoncadCircuitSchedule();
    }
  });
  assert(circuitCheck.ok, `Electrical circuit regression failed: ${circuitCheck.error}`);
  console.log("PASS: electrical logical circuits connect, edit, disconnect, undo, redo, save, and restore switch-to-light relationships through project import.");

  const circuitGroupingCheck = await page.evaluate(() => {
    const original = elements.slice();
    try {
      elements.splice(0,elements.length,
        {id:"group-room",type:"room",name:"Living Room"},
        {id:"group-switch",type:"electrical",electricalKind:"switch",name:"Main Switch",roomId:"group-room",connectedLightIds:["group-light-1","group-light-2"],circuitRef:"L7"},
        {id:"group-light-1",type:"electrical",electricalKind:"ceiling-light",name:"Ceiling Light 1",roomId:"group-room"},
        {id:"group-light-2",type:"electrical",electricalKind:"wall-light",name:"Wall Light 2",roomId:"group-room"}
      );
      renderMoncadCircuitSchedule();
      const body=document.getElementById("moncadCircuitRows");
      const groups=body.querySelectorAll("tr.moncad-circuit-group");
      const lights=body.querySelectorAll("tr.moncad-circuit-light-row");
      const updates=body.querySelectorAll("[data-circuit-update]");
      const disconnects=body.querySelectorAll("[data-circuit-disconnect]");
      return {groupCount:groups.length,lightCount:lights.length,updateCount:updates.length,
        disconnectCount:disconnects.length,groupText:groups[0]?.textContent||"",
        inputCount:body.querySelectorAll("[data-circuit-ref-for]").length};
    } finally {
      elements.splice(0,elements.length,...original);
      renderCanvas();
      renderMoncadCircuitSchedule();
    }
  });
  assert(circuitGroupingCheck.groupCount===1&&circuitGroupingCheck.lightCount===2&&
    circuitGroupingCheck.updateCount===1&&circuitGroupingCheck.disconnectCount===2&&
    circuitGroupingCheck.inputCount===1&&/Living Room/.test(circuitGroupingCheck.groupText)&&
    /Main Switch/.test(circuitGroupingCheck.groupText)&&/2 lighting points/.test(circuitGroupingCheck.groupText),
    "Electrical schedule grouping failed: "+JSON.stringify(circuitGroupingCheck));
  console.log("PASS: circuit schedule groups multiple lighting points under one switch with one shared circuit update and individual disconnect controls.");

  const circuitGroupActionsCheck = await page.evaluate(() => {
    const original = elements.slice();
    const originalUndo = undoHistory.slice();
    const originalRedo = redoHistory.slice();
    try {
      elements.splice(0,elements.length,
        {id:"action-room",type:"room",name:"Action Test Room"},
        {id:"action-switch",type:"electrical",electricalKind:"switch",name:"Action Test Switch",roomId:"action-room",connectedLightIds:["action-light-1","action-light-2"],circuitRef:"L7",circuit:"L7"},
        {id:"action-light-1",type:"electrical",electricalKind:"ceiling-light",name:"Action Light 1",roomId:"action-room",circuitRef:"L7",circuit:"L7"},
        {id:"action-light-2",type:"electrical",electricalKind:"wall-light",name:"Action Light 2",roomId:"action-room",circuitRef:"L7",circuit:"L7"}
      );
      undoHistory.splice(0,undoHistory.length);
      redoHistory.splice(0,redoHistory.length);
      renderMoncadCircuitSchedule();
      const body=document.getElementById("moncadCircuitRows");
      const input=body.querySelector("[data-circuit-ref-for='action-switch']");
      const update=body.querySelector("[data-circuit-update='action-switch']");
      if(!input||!update)throw new Error("Grouped circuit update controls were not rendered.");
      input.value="L8";
      update.click();
      const sw=elements.find(item=>item.id==="action-switch");
      const first=elements.find(item=>item.id==="action-light-1");
      const second=elements.find(item=>item.id==="action-light-2");
      if(sw.circuitRef!=="L8"||sw.circuit!=="L8"||
         first.circuitRef!=="L8"||first.circuit!=="L8"||
         second.circuitRef!=="L8"||second.circuit!=="L8")
        throw new Error("One group update did not propagate L8 to the switch and both lights.");
      undo();
      const undoSwitch=elements.find(item=>item.id==="action-switch");
      const undoFirst=elements.find(item=>item.id==="action-light-1");
      const undoSecond=elements.find(item=>item.id==="action-light-2");
      if(undoSwitch?.circuitRef!=="L7"||undoFirst?.circuitRef!=="L7"||undoSecond?.circuitRef!=="L7")
        throw new Error("Undo did not restore L7 across the complete circuit group.");
      redo();
      const redoSwitch=elements.find(item=>item.id==="action-switch");
      const redoFirst=elements.find(item=>item.id==="action-light-1");
      const redoSecond=elements.find(item=>item.id==="action-light-2");
      if(redoSwitch?.circuitRef!=="L8"||redoFirst?.circuitRef!=="L8"||redoSecond?.circuitRef!=="L8")
        throw new Error("Redo did not restore L8 across the complete circuit group.");
      const firstDisconnect=body.querySelector("[data-circuit-disconnect='action-switch'][data-light-id='action-light-1']");
      if(!firstDisconnect)throw new Error("First light disconnect control was not rendered.");
      firstDisconnect.click();
      const remainingSwitch=elements.find(item=>item.id==="action-switch");
      const remainingFirst=elements.find(item=>item.id==="action-light-1");
      const remainingSecond=elements.find(item=>item.id==="action-light-2");
      if(remainingSwitch.connectedLightIds.length!==1||remainingSwitch.connectedLightIds[0]!=="action-light-2")
        throw new Error("Disconnecting the first light did not preserve the second connection.");
      if(remainingFirst.circuitRef!==undefined||remainingFirst.circuit!==undefined)
        throw new Error("Disconnected first light retained circuit metadata.");
      if(remainingSecond.circuitRef!=="L8"||remainingSecond.circuit!=="L8")
        throw new Error("Disconnecting the first light damaged the remaining light's circuit metadata.");
      undo();
      const restoredSwitch=elements.find(item=>item.id==="action-switch");
      const restoredFirst=elements.find(item=>item.id==="action-light-1");
      if(restoredSwitch?.connectedLightIds.length!==2||restoredFirst?.circuitRef!=="L8")
        throw new Error("Undo did not restore the individually disconnected light and its circuit metadata.");
      redo();
      const redoneSwitch=elements.find(item=>item.id==="action-switch");
      const redoneFirst=elements.find(item=>item.id==="action-light-1");
      if(redoneSwitch?.connectedLightIds.length!==1||redoneSwitch?.connectedLightIds[0]!=="action-light-2"||
         redoneFirst?.circuitRef!==undefined)
        throw new Error("Redo did not reapply the individual disconnect without affecting the remaining light.");
      const remainingRows=body.querySelectorAll("tr.moncad-circuit-light-row");
      if(remainingRows.length!==1||!/Action Light 2/.test(remainingRows[0].textContent))
        throw new Error("Schedule did not retain exactly the remaining light after an individual disconnect.");
      const secondDisconnect=body.querySelector("[data-circuit-disconnect='action-switch'][data-light-id='action-light-2']");
      if(!secondDisconnect)throw new Error("Second light disconnect control was not rendered.");
      secondDisconnect.click();
      const finalSwitch=elements.find(item=>item.id==="action-switch");
      if(finalSwitch?.connectedLightIds.length!==0||body.querySelectorAll("tr.moncad-circuit-light-row").length!==0)
        throw new Error("Disconnecting the final light did not empty the group.");
      return {ok:true,groupUpdatePropagates:true,individualDisconnectPreservesOtherLight:true,finalDisconnectEmptiesGroup:true};
    } catch(error) {
      return {ok:false,error:error.stack||error.message};
    } finally {
      elements.splice(0,elements.length,...original);
      undoHistory.splice(0,undoHistory.length,...originalUndo);
      redoHistory.splice(0,redoHistory.length,...originalRedo);
      renderCanvas();
      renderMoncadCircuitSchedule();
    }
  });
  assert(circuitGroupActionsCheck.ok,"Electrical grouped action regression failed: "+circuitGroupActionsCheck.error);
  console.log("PASS: grouped circuit update propagates to every linked light; disconnecting one light preserves the others; disconnecting the final light empties the group.");

  const circuitIntegrityCheck = await page.evaluate(() => {
    const original = elements.slice();
    try {
      elements.splice(0, elements.length,
        {id:"audit-room-a",type:"room",name:"Room A"},
        {id:"audit-room-b",type:"room",name:"Room B"},
        {id:"audit-switch-a",type:"electrical",electricalKind:"switch",name:"Switch A",roomId:"audit-room-a",
          connectedLightIds:["audit-light-a","audit-light-a","missing-light","audit-light-b"]},
        {id:"audit-switch-b",type:"electrical",electricalKind:"switch",name:"Switch B",roomId:"audit-room-a",
          connectedLightIds:["audit-light-b"]},
        {id:"audit-light-a",type:"electrical",electricalKind:"ceiling-light",name:"Light A",roomId:"audit-room-a"},
        {id:"audit-light-b",type:"electrical",electricalKind:"wall-light",name:"Light B",roomId:"audit-room-b"}
      );
      renderMoncadCircuitSchedule();
      const issues=moncadGetCircuitIntegrityIssues();
      const visibleWarnings=document.getElementById("moncadCircuitWarnings");
      const warningText=visibleWarnings&&visibleWarnings.textContent||"";
      return {issues,warningText,duplicate:issues.some(x=>/duplicate/i.test(x)),
        missing:issues.some(x=>/missing lighting point/i.test(x)),
        crossRoom:issues.some(x=>/different rooms/i.test(x)),
        multiSwitch:issues.some(x=>/more than one switch/i.test(x)),
        warningsVisible:!!visibleWarnings&&visibleWarnings.style.display!=="none"&&warningText.length>0};
    } finally {
      elements.splice(0,elements.length,...original);
      renderCanvas();
      renderMoncadCircuitSchedule();
    }
  });
  assert(circuitIntegrityCheck.duplicate&&circuitIntegrityCheck.missing&&
    circuitIntegrityCheck.crossRoom&&circuitIntegrityCheck.multiSwitch&&circuitIntegrityCheck.warningsVisible,
    "Electrical integrity audit missed a defect or failed to display warnings: "+JSON.stringify(circuitIntegrityCheck));
  console.log("PASS: electrical integrity audit detects relationship defects and displays actionable warnings in the editor.");


  const browserReloadPersistence = await page.evaluate(() => {
    const libraryKey = moncadProjectManager.storageKey;
    const recoveryKey = moncadProjectManager.recoveryKey;
    const versionKey = moncadProjectManager.versionKey;
    const previous = {
      library: localStorage.getItem(libraryKey),
      recovery: localStorage.getItem(recoveryKey),
      versions: localStorage.getItem(versionKey),
      id: moncadProjectManager.currentProjectId,
      name: moncadProjectManager.currentProjectName,
      elements: elements.slice()
    };
    const projectId = "browser-reload-circuit-regression";
    try {
      moncadProjectManager.currentProjectId = projectId;
      moncadProjectManager.currentProjectName = "Browser Reload Circuit Test";
      elements.splice(0,elements.length,
        {id:"reload-room",type:"room",name:"Reload Test Room"},
        {id:"reload-switch",type:"electrical",electricalKind:"switch",name:"Reload Test Switch",
          roomId:"reload-room",connectedLightIds:["reload-light-a","reload-light-b"],circuitRef:"L12",circuit:"L12"},
        {id:"reload-light-a",type:"electrical",electricalKind:"ceiling-light",name:"Reload Light A",
          roomId:"reload-room",circuitRef:"L12",circuit:"L12"},
        {id:"reload-light-b",type:"electrical",electricalKind:"wall-light",name:"Reload Light B",
          roomId:"reload-room",circuitRef:"L12",circuit:"L12"}
      );
      moncadSaveManagedProject();
      const saved=moncadGetProjectLibrary().find(item=>item.id===projectId);
      const recovery=moncadReadStorage(recoveryKey,{})[projectId];
      if(!saved||saved.elements.length!==4||!recovery)
        throw new Error("Managed save did not create library and recovery snapshots.");
      return {ok:true,projectId,libraryKey,recoveryKey,versionKey,previous};
    } catch(error) {
      localStorage.setItem(libraryKey,previous.library||"[]");
      localStorage.setItem(recoveryKey,previous.recovery||"{}");
      localStorage.setItem(versionKey,previous.versions||"{}");
      moncadProjectManager.currentProjectId=previous.id;
      moncadProjectManager.currentProjectName=previous.name;
      elements.splice(0,elements.length,...previous.elements);
      return {ok:false,error:error.stack||error.message};
    }
  });
  assert(browserReloadPersistence.ok,"Pre-reload managed save failed: "+browserReloadPersistence.error);
  await page.reload({waitUntil:"domcontentloaded"});
  await page.waitForFunction(() => typeof moncadGetProjectLibrary==="function" &&
    typeof moncadLoadProjectData==="function",null,{timeout:15000});
  const reopenedPersistence = await page.evaluate(({projectId,libraryKey,recoveryKey,versionKey,previous}) => {
    try {
      const saved=moncadGetProjectLibrary().find(item=>item.id===projectId);
      const recovery=moncadReadStorage(recoveryKey,{})[projectId];
      if(!saved)throw new Error("Saved project was not present in browser storage after page reload.");
      if(!recovery)throw new Error("Recovery snapshot was not present after page reload.");
      moncadLoadProjectData(saved);
      const connections=moncadGetCircuitConnections();
      const sw=elements.find(item=>item.id==="reload-switch");
      const lightA=elements.find(item=>item.id==="reload-light-a");
      const lightB=elements.find(item=>item.id==="reload-light-b");
      if(connections.length!==2||connections.some(item=>item.circuit!=="L12")||
         sw?.connectedLightIds?.length!==2||lightA?.circuitRef!=="L12"||lightB?.circuitRef!=="L12")
        throw new Error("Reopened project did not restore both L12 lighting connections.");
      return {ok:true,librarySurvivedReload:true,recoverySurvivedReload:true,
        projectOpenedAfterReload:true,restoredConnections:connections.length};
    } catch(error) {
      return {ok:false,error:error.stack||error.message};
    } finally {
      localStorage.setItem(libraryKey,previous.library||"[]");
      localStorage.setItem(recoveryKey,previous.recovery||"{}");
      localStorage.setItem(versionKey,previous.versions||"{}");
      moncadProjectManager.currentProjectId=previous.id;
      moncadProjectManager.currentProjectName=previous.name;
      elements.splice(0,elements.length,...previous.elements);
      renderCanvas();
      renderMoncadCircuitSchedule();
    }
  },browserReloadPersistence);
  assert(reopenedPersistence.ok,"Browser reload persistence regression failed: "+reopenedPersistence.error);
  console.log("PASS: managed multi-light circuit project survives a full editor page reload and can be reopened with both circuit links intact.");

  const projectLibraryRootSetup = await page.evaluate(() => {
    const keys = {
      library: moncadProjectManager.storageKey,
      recovery: moncadProjectManager.recoveryKey,
      versions: moncadProjectManager.versionKey
    };
    return {
      keys,
      previous: {
        library: localStorage.getItem(keys.library),
        recovery: localStorage.getItem(keys.recovery),
        versions: localStorage.getItem(keys.versions),
        id: moncadProjectManager.currentProjectId,
        name: moncadProjectManager.currentProjectName,
        elements: elements.slice()
      }
    };
  });
  try {
    const libraryRootVariants = await page.evaluate(() => {
      const key = moncadProjectManager.storageKey;
      const cases = [
        {name:"null",raw:"null"},
        {name:"object",raw:'{"unexpected":true}'},
        {name:"string",raw:'"unexpected"'},
        {name:"number",raw:"42"},
        {name:"malformed-json",raw:"{broken"}
      ];
      return cases.map((test,index) => {
        localStorage.setItem(key,test.raw);
        const normalized = moncadGetProjectLibrary();
        const validRoot = Array.isArray(normalized);
        const projectId = "library-corruption-test-" + index;
        moncadProjectManager.currentProjectId = projectId;
        moncadProjectManager.currentProjectName = "Library Corruption Test " + test.name;
        elements.splice(0,elements.length,{id:projectId+"-line",type:"line",x1:0,y1:0,x2:10,y2:10});
        moncadSaveManagedProject();
        let stored;
        try { stored = JSON.parse(localStorage.getItem(key) || "null"); } catch(error) { stored = null; }
        const saved = Array.isArray(stored) && stored.find(item =>
          item.id === projectId && Array.isArray(item.elements) && item.elements.length === 1
        );
        return {name:test.name,validRoot,saved:!!saved};
      });
    });
    assert(libraryRootVariants.every(item=>item.validRoot&&item.saved),
      "Project library did not normalize malformed roots and save valid projects: "+JSON.stringify(libraryRootVariants));
    console.log("PASS: project library normalizes null, object, string, number and malformed-JSON roots and successfully saves a valid project.");
  } finally {
    await page.evaluate(({keys,previous}) => {
      if(previous.library===null)localStorage.removeItem(keys.library); else localStorage.setItem(keys.library,previous.library);
      if(previous.recovery===null)localStorage.removeItem(keys.recovery); else localStorage.setItem(keys.recovery,previous.recovery);
      if(previous.versions===null)localStorage.removeItem(keys.versions); else localStorage.setItem(keys.versions,previous.versions);
      moncadProjectManager.currentProjectId=previous.id;
      moncadProjectManager.currentProjectName=previous.name;
      elements.splice(0,elements.length,...previous.elements);
      renderCanvas();
    },projectLibraryRootSetup);
  }


  const projectRecordIntegritySetup = await page.evaluate(() => {
    const key = moncadProjectManager.storageKey;
    return {
      key,
      previous: {
        library: localStorage.getItem(key),
        recovery: localStorage.getItem(moncadProjectManager.recoveryKey),
        versions: localStorage.getItem(moncadProjectManager.versionKey),
        id: moncadProjectManager.currentProjectId,
        name: moncadProjectManager.currentProjectName,
        elements: elements.slice()
      }
    };
  });
  try {
    const recordIntegrity = await page.evaluate(() => {
      const key = moncadProjectManager.storageKey;
      const make = (id,name,marker) => ({
        id,name,createdAt:"2026-01-01T00:00:00.000Z",
        updatedAt:"2026-12-17T00:00:00.000Z",
        elements:[{id:marker,type:"line"}]
      });
      localStorage.setItem(key,JSON.stringify([
        make("duplicate-project","Older duplicate","older-line"),
        null,
        {name:"Missing ID",elements:[]},
        make("keep-project","Keep Project","keep-line"),
        {id:"wrong-elements",name:"Wrong elements",elements:{}},
        make("duplicate-project","Latest duplicate","latest-line"),
        "not-a-project"
      ]));
      const normalized = moncadGetProjectLibrary();
      const ids = normalized.map(project=>project.id);
      const duplicate = normalized.find(project=>project.id==="duplicate-project");
      const kept = normalized.find(project=>project.id==="keep-project");
      const validRecordsOnly = normalized.every(project =>
        project && typeof project.id==="string" && project.id.trim() &&
        Array.isArray(project.elements)
      );
      const latestDuplicateWon = duplicate?.name==="Latest duplicate" &&
        duplicate.elements[0].id==="latest-line";
      const projectId = "duplicate-project";
      moncadProjectManager.currentProjectId = projectId;
      moncadProjectManager.currentProjectName = "Updated Duplicate";
      elements.splice(0,elements.length,{id:"updated-geometry",type:"line"});
      const saveBefore = moncadSaveProjectLibrary(normalized);
      moncadSaveManagedProject();
      const stored = JSON.parse(localStorage.getItem(key)||"[]");
      const storedMatches = stored.filter(project=>project.id===projectId);
      const savedOnce = storedMatches.length===1 &&
        storedMatches[0].name==="Updated Duplicate" &&
        storedMatches[0].elements.length===1 &&
        storedMatches[0].elements[0].id==="updated-geometry";
      return {
        ids,validRecordsOnly,latestDuplicateWon,keptValid:!!kept,
        saveBefore,savedOnce,storedIds:stored.map(project=>project.id)
      };
    });
    assert(recordIntegrity.validRecordsOnly && recordIntegrity.latestDuplicateWon &&
      recordIntegrity.keptValid && recordIntegrity.saveBefore && recordIntegrity.savedOnce &&
      recordIntegrity.ids.length===2 &&
      new Set(recordIntegrity.storedIds).size===recordIntegrity.storedIds.length,
      "Project library record integrity failed: "+JSON.stringify(recordIntegrity));
    console.log("PASS: project library filters malformed and missing-ID records, keeps the latest duplicate ID, and saves one updated record per project.");
  } finally {
    await page.evaluate(({key,previous}) => {
      if(previous.library===null)localStorage.removeItem(key); else localStorage.setItem(key,previous.library);
      if(previous.recovery===null)localStorage.removeItem(moncadProjectManager.recoveryKey); else localStorage.setItem(moncadProjectManager.recoveryKey,previous.recovery);
      if(previous.versions===null)localStorage.removeItem(moncadProjectManager.versionKey); else localStorage.setItem(moncadProjectManager.versionKey,previous.versions);
      moncadProjectManager.currentProjectId=previous.id;
      moncadProjectManager.currentProjectName=previous.name;
      elements.splice(0,elements.length,...previous.elements);
      renderCanvas();
    },projectRecordIntegritySetup);
  }

  /* Rename, duplicate and reopen must remain safe when the stored library
     also contains malformed records and duplicate IDs. */
  const projectLifecycleSetup = await page.evaluate(() => ({
    keys: {
      library: moncadProjectManager.storageKey,
      recovery: moncadProjectManager.recoveryKey,
      versions: moncadProjectManager.versionKey
    },
    previous: {
      library: localStorage.getItem(moncadProjectManager.storageKey),
      recovery: localStorage.getItem(moncadProjectManager.recoveryKey),
      versions: localStorage.getItem(moncadProjectManager.versionKey),
      id: moncadProjectManager.currentProjectId,
      name: moncadProjectManager.currentProjectName,
      elements: elements.slice(),
      layers: typeof moncadLayers !== "undefined" ? JSON.parse(JSON.stringify(moncadLayers)) : null,
      activeLayer: typeof activeLayer !== "undefined" ? activeLayer : null,
      building: typeof moncadBuilding !== "undefined" ? JSON.parse(JSON.stringify(moncadBuilding)) : null
    }
  }));
  try {
    const lifecycleResult = await page.evaluate(() => {
      const key = moncadProjectManager.storageKey;
      const make = (id,name,elementId) => ({
        id,name,createdAt:"2026-01-01T00:00:00.000Z",
        updatedAt:"2026-12-17T00:00:00.000Z",
        roomCounter:0,elements:[{id:elementId,type:"line",x1:1,y1:2,x2:3,y2:4}],
        building:null,layers:[],activeLayer:"Walls"
      });
      const original = make("lifecycle-original","Original Project","original-geometry");
      const other = make("lifecycle-other","Other Valid Project","other-geometry");
      localStorage.setItem(key,JSON.stringify([
        original,
        null,
        {name:"Missing ID",elements:[]},
        make("lifecycle-original","Stale Duplicate","stale-geometry"),
        other,
        {id:"bad-elements",name:"Malformed",elements:{}},
        "not-a-project"
      ]));
      moncadProjectManager.currentProjectId = original.id;
      moncadProjectManager.currentProjectName = original.name;
      elements.splice(0,elements.length,...JSON.parse(JSON.stringify(original.elements)));

      const originalPrompt = window.prompt;
      const originalConfirm = window.confirm;
      try {
        window.prompt = () => "Original Renamed";
        moncadRenameProject();
        const afterRename = JSON.parse(localStorage.getItem(key)||"[]");
        const renamedMatches = afterRename.filter(project=>project.id===original.id);
        const otherAfterRename = afterRename.find(project=>project.id===other.id);

        window.prompt = () => "Original Working Copy";
        moncadDuplicateProject();
        const afterDuplicate = JSON.parse(localStorage.getItem(key)||"[]");
        const duplicate = afterDuplicate.find(project=>
          project.id!==original.id && project.name==="Original Working Copy"
        );
        const originalAfterDuplicate = afterDuplicate.filter(project=>project.id===original.id);
        const otherAfterDuplicate = afterDuplicate.find(project=>project.id===other.id);

        window.confirm = () => true;
        moncadOpenManagedProject(original.id);
        const reopenedOriginal = {
          id:moncadProjectManager.currentProjectId,
          name:moncadProjectManager.currentProjectName,
          elementIds:elements.map(item=>item.id)
        };
        return {
          renameKeptSingleRecord:renamedMatches.length===1 &&
            renamedMatches[0].name==="Original Renamed" &&
            renamedMatches[0].elements[0].id==="original-geometry",
          renamePreservedOther:otherAfterRename?.elements[0]?.id==="other-geometry",
          malformedRecordsRemoved:afterRename.every(project=>
            project && typeof project.id==="string" && Array.isArray(project.elements)),
          duplicateCreated:!!duplicate && duplicate.id!==original.id &&
            duplicate.elements[0].id==="original-geometry",
          originalPreservedAfterDuplicate:originalAfterDuplicate.length===1 &&
            originalAfterDuplicate[0].name==="Original Renamed" &&
            originalAfterDuplicate[0].elements[0].id==="original-geometry",
          otherPreservedAfterDuplicate:otherAfterDuplicate?.elements[0]?.id==="other-geometry",
          reopenedOriginalCorrectly:reopenedOriginal.id===original.id &&
            reopenedOriginal.name==="Original Renamed" &&
            reopenedOriginal.elementIds.length===1 &&
            reopenedOriginal.elementIds[0]==="original-geometry",
          finalIds:afterDuplicate.map(project=>project.id)
        };
      } finally {
        window.prompt = originalPrompt;
        window.confirm = originalConfirm;
      }
    });
    assert(lifecycleResult.renameKeptSingleRecord &&
      lifecycleResult.renamePreservedOther &&
      lifecycleResult.malformedRecordsRemoved &&
      lifecycleResult.duplicateCreated &&
      lifecycleResult.originalPreservedAfterDuplicate &&
      lifecycleResult.otherPreservedAfterDuplicate &&
      lifecycleResult.reopenedOriginalCorrectly,
      "Project rename/duplicate/reopen lifecycle damaged valid project data: "+JSON.stringify(lifecycleResult));
    console.log("PASS: rename, duplicate and reopen preserve the original and other valid projects while filtering malformed and duplicate library records.");
  } finally {
    await page.evaluate(({keys,previous}) => {
      if(previous.library===null)localStorage.removeItem(keys.library); else localStorage.setItem(keys.library,previous.library);
      if(previous.recovery===null)localStorage.removeItem(keys.recovery); else localStorage.setItem(keys.recovery,previous.recovery);
      if(previous.versions===null)localStorage.removeItem(keys.versions); else localStorage.setItem(keys.versions,previous.versions);
      moncadProjectManager.currentProjectId=previous.id;
      moncadProjectManager.currentProjectName=previous.name;
      elements.splice(0,elements.length,...previous.elements);
      if(previous.layers!==null && typeof moncadLayers!=="undefined") moncadLayers=previous.layers;
      if(previous.activeLayer!==null && typeof activeLayer!=="undefined") activeLayer=previous.activeLayer;
      if(previous.building!==null && typeof moncadBuilding!=="undefined") moncadBuilding=previous.building;
      renderCanvas();
    },projectLifecycleSetup);
  }

  /* A failed library write must not leave a renamed or duplicated
     project active in memory when the saved library remains unchanged. */
  const projectSaveFailureSetup = await page.evaluate(() => ({
    keys: {
      library: moncadProjectManager.storageKey,
      recovery: moncadProjectManager.recoveryKey,
      versions: moncadProjectManager.versionKey
    },
    previous: {
      library: localStorage.getItem(moncadProjectManager.storageKey),
      recovery: localStorage.getItem(moncadProjectManager.recoveryKey),
      versions: localStorage.getItem(moncadProjectManager.versionKey),
      id: moncadProjectManager.currentProjectId,
      name: moncadProjectManager.currentProjectName,
      elements: elements.slice()
    }
  }));
  try {
    const saveFailureResult = await page.evaluate(() => {
      const key = moncadProjectManager.storageKey;
      const originalSetItem = Storage.prototype.setItem;
      const originalPrompt = window.prompt;
      const project = {
        id:"save-failure-project",name:"Saved Original",
        createdAt:"2026-01-01T00:00:00.000Z",
        updatedAt:"2026-12-17T00:00:00.000Z",
        roomCounter:0,elements:[{id:"saved-original-geometry",type:"line"}],
        building:null,layers:[],activeLayer:"Walls"
      };
      localStorage.setItem(key,JSON.stringify([project]));
      moncadProjectManager.currentProjectId = project.id;
      moncadProjectManager.currentProjectName = project.name;
      elements.splice(0,elements.length,...JSON.parse(JSON.stringify(project.elements)));
      let renameResult = null;
      let duplicateActiveStateUnchanged = false;
      let duplicateLibraryUnchanged = false;
      try {
        Storage.prototype.setItem = function(storageKey,value) {
          if(storageKey===key) throw new DOMException("Simulated quota exceeded","QuotaExceededError");
          return originalSetItem.call(this,storageKey,value);
        };
        window.prompt = () => "Unsaved Rename";
        renameResult = moncadRenameProject();
        const afterRename = JSON.parse(localStorage.getItem(key)||"[]");
        const renameRolledBack = moncadProjectManager.currentProjectName==="Saved Original" &&
          afterRename.length===1 && afterRename[0].name==="Saved Original";
        window.prompt = () => "Unsaved Duplicate";
        moncadDuplicateProject();
        const afterDuplicate = JSON.parse(localStorage.getItem(key)||"[]");
        duplicateActiveStateUnchanged = moncadProjectManager.currentProjectId===project.id &&
          moncadProjectManager.currentProjectName==="Saved Original";
        duplicateLibraryUnchanged = afterDuplicate.length===1 &&
          afterDuplicate[0].id===project.id &&
          afterDuplicate[0].elements[0].id==="saved-original-geometry";
        return {
          renameResult,
          renameRolledBack,
          duplicateActiveStateUnchanged,
          duplicateLibraryUnchanged,
          statusText:document.getElementById("toolStatus")?.textContent||""
        };
      } finally {
        Storage.prototype.setItem = originalSetItem;
        window.prompt = originalPrompt;
      }
    });
    assert(saveFailureResult.renameResult===false &&
      saveFailureResult.renameRolledBack &&
      saveFailureResult.duplicateActiveStateUnchanged &&
      saveFailureResult.duplicateLibraryUnchanged,
      "Project state changed despite failed library storage write: "+JSON.stringify(saveFailureResult));
    console.log("PASS: failed project-library writes roll back rename and prevent duplicate activation while preserving the saved original project.");
  } finally {
    await page.evaluate(({keys,previous}) => {
      if(previous.library===null)localStorage.removeItem(keys.library); else localStorage.setItem(keys.library,previous.library);
      if(previous.recovery===null)localStorage.removeItem(keys.recovery); else localStorage.setItem(keys.recovery,previous.recovery);
      if(previous.versions===null)localStorage.removeItem(keys.versions); else localStorage.setItem(keys.versions,previous.versions);
      moncadProjectManager.currentProjectId=previous.id;
      moncadProjectManager.currentProjectName=previous.name;
      elements.splice(0,elements.length,...previous.elements);
      renderCanvas();
    },projectSaveFailureSetup);
  }

  /* Save As must restore the previous active project when the library write fails. */
  const saveAsFailureSetup = await page.evaluate(() => ({
    keys: {
      library: moncadProjectManager.storageKey,
      recovery: moncadProjectManager.recoveryKey,
      versions: moncadProjectManager.versionKey
    },
    previous: {
      library: localStorage.getItem(moncadProjectManager.storageKey),
      recovery: localStorage.getItem(moncadProjectManager.recoveryKey),
      versions: localStorage.getItem(moncadProjectManager.versionKey),
      id: moncadProjectManager.currentProjectId,
      name: moncadProjectManager.currentProjectName,
      elements: elements.slice()
    }
  }));
  try {
    const saveAsFailureResult = await page.evaluate(() => {
      const key = moncadProjectManager.storageKey;
      const originalSetItem = Storage.prototype.setItem;
      const originalPrompt = window.prompt;
      const project = {
        id:"save-as-original-project",name:"Original Before Save As",
        createdAt:"2026-01-01T00:00:00.000Z",
        updatedAt:"2026-12-17T00:00:00.000Z",
        roomCounter:0,elements:[{id:"save-as-original-geometry",type:"line"}],
        building:null,layers:[],activeLayer:"Walls"
      };
      localStorage.setItem(key,JSON.stringify([project]));
      moncadProjectManager.currentProjectId=project.id;
      moncadProjectManager.currentProjectName=project.name;
      elements.splice(0,elements.length,...JSON.parse(JSON.stringify(project.elements)));
      try {
        Storage.prototype.setItem=function(storageKey,value) {
          if(storageKey===key) throw new DOMException("Simulated quota exceeded","QuotaExceededError");
          return originalSetItem.call(this,storageKey,value);
        };
        window.prompt=()=>"Unsaved Save As Copy";
        const result=moncadSaveAsProject();
        const savedLibrary=JSON.parse(localStorage.getItem(key)||"[]");
        return {
          result,
          activeStateRestored:moncadProjectManager.currentProjectId===project.id &&
            moncadProjectManager.currentProjectName===project.name,
          libraryUnchanged:savedLibrary.length===1 &&
            savedLibrary[0].id===project.id &&
            savedLibrary[0].name===project.name &&
            savedLibrary[0].elements[0].id==="save-as-original-geometry"
        };
      } finally {
        Storage.prototype.setItem=originalSetItem;
        window.prompt=originalPrompt;
      }
    });
    assert(saveAsFailureResult.result===false &&
      saveAsFailureResult.activeStateRestored &&
      saveAsFailureResult.libraryUnchanged,
      "Failed Save As did not restore the original project: "+JSON.stringify(saveAsFailureResult));
    console.log("PASS: failed Save As restores the previous active project and preserves the saved original library record.");
  } finally {
    await page.evaluate(({keys,previous}) => {
      if(previous.library===null)localStorage.removeItem(keys.library); else localStorage.setItem(keys.library,previous.library);
      if(previous.recovery===null)localStorage.removeItem(keys.recovery); else localStorage.setItem(keys.recovery,previous.recovery);
      if(previous.versions===null)localStorage.removeItem(keys.versions); else localStorage.setItem(keys.versions,previous.versions);
      moncadProjectManager.currentProjectId=previous.id;
      moncadProjectManager.currentProjectName=previous.name;
      elements.splice(0,elements.length,...previous.elements);
      renderCanvas();
    },saveAsFailureSetup);
  }

  /* Project Library dates must safely handle malformed and missing timestamps. */
  const projectDateSetup = await page.evaluate(() => ({
    key: moncadProjectManager.storageKey,
    previous: localStorage.getItem(moncadProjectManager.storageKey)
  }));
  try {
    const projectDateLabels = await page.evaluate(() => {
      const key = moncadProjectManager.storageKey;
      const makeProject = (id, updatedAt) => ({
        id, name:id, createdAt:"2026-01-01T00:00:00.000Z",
        updatedAt, roomCounter:0, elements:[{id:id+"-geometry",type:"line"}],
        building:null, layers:[], activeLayer:"Walls"
      });
      localStorage.setItem(key, JSON.stringify([
        makeProject("project-date-invalid", "not-a-date"),
        makeProject("project-date-missing", undefined),
        makeProject("project-date-valid", new Date().toISOString())
      ]));
      moncadBuildProjectWindow();
      moncadRefreshProjectList();
      return Array.from(document.querySelectorAll("#moncadProjectList > div")).map(row => ({
        name: row.querySelector("strong")?.textContent,
        date: row.querySelector("div")?.textContent
      }));
    });
    const unknownProjectDates = projectDateLabels.filter(item =>
      item.name === "project-date-invalid" || item.name === "project-date-missing"
    );
    assert(unknownProjectDates.length === 2 &&
      unknownProjectDates.every(item => item.date === "Updated: Unknown") &&
      projectDateLabels.some(item => item.name === "project-date-valid" &&
        item.date.startsWith("Updated: ") && !item.date.includes("Unknown")),
      "Project Library did not safely label invalid/missing dates or preserve valid dates: " +
        JSON.stringify(projectDateLabels));
    console.log("PASS: Project Library labels invalid and missing update dates as Unknown while formatting valid dates normally.");
  } finally {
    await page.evaluate(({key, previous}) => {
      if (previous === null) localStorage.removeItem(key);
      else localStorage.setItem(key, previous);
      document.getElementById("moncadProjectWindow")?.remove();
    }, projectDateSetup);
  }

  /* Restoring a historical version must be atomic when the managed
     project-library write fails: keep the active drawing and do not add a
     misleading restore snapshot or success status. */
  const versionRestoreFailureSetup = await page.evaluate(() => ({
    keys: {
      library: moncadProjectManager.storageKey,
      recovery: moncadProjectManager.recoveryKey,
      versions: moncadProjectManager.versionKey
    },
    previous: {
      library: localStorage.getItem(moncadProjectManager.storageKey),
      recovery: localStorage.getItem(moncadProjectManager.recoveryKey),
      versions: localStorage.getItem(moncadProjectManager.versionKey),
      id: moncadProjectManager.currentProjectId,
      name: moncadProjectManager.currentProjectName,
      elements: JSON.parse(JSON.stringify(elements)),
      roomCounter,
      building: typeof moncadBuilding !== "undefined" ? JSON.parse(JSON.stringify(moncadBuilding)) : null,
      layers: typeof moncadLayers !== "undefined" ? JSON.parse(JSON.stringify(moncadLayers)) : null,
      activeLayer: typeof activeLayer !== "undefined" ? activeLayer : null
    }
  }));
  try {
    const restoreFailureResult = await page.evaluate(() => {
      const libraryKey = moncadProjectManager.storageKey;
      const versionsKey = moncadProjectManager.versionKey;
      const originalSetItem = Storage.prototype.setItem;
      const originalConfirm = window.confirm;
      const project = {
        id:"version-restore-failure-project",
        name:"Current Saved Project",
        createdAt:"2026-01-01T00:00:00.000Z",
        updatedAt:"2026-12-17T00:00:00.000Z",
        roomCounter:2,
        elements:[{id:"current-project-line",type:"line",x1:0,y1:0,x2:100,y2:0}],
        building:null,layers:[],activeLayer:"Walls"
      };
      const oldVersion = {
        ...project,
        name:"Historical Version",
        roomCounter:1,
        elements:[{id:"historical-version-line",type:"line",x1:0,y1:0,x2:50,y2:0}],
        versionId:"restore-failure-version",
        versionLabel:"Earlier Drawing",
        savedAt:"2026-12-01T00:00:00.000Z"
      };
      localStorage.setItem(libraryKey,JSON.stringify([project]));
      localStorage.setItem(versionsKey,JSON.stringify({
        [project.id]:[oldVersion]
      }));
      moncadProjectManager.currentProjectId=project.id;
      moncadProjectManager.currentProjectName=project.name;
      elements.splice(0,elements.length,...JSON.parse(JSON.stringify(project.elements)));
      roomCounter=project.roomCounter;
      window.confirm=()=>true;
      try {
        Storage.prototype.setItem=function(key,value) {
          if(key===libraryKey) throw new DOMException("Simulated quota exceeded","QuotaExceededError");
          return originalSetItem.call(this,key,value);
        };
        moncadRestoreVersion(oldVersion.versionId);
        const storedLibrary=JSON.parse(localStorage.getItem(libraryKey)||"[]");
        const storedHistory=JSON.parse(localStorage.getItem(versionsKey)||"{}");
        const versions=storedHistory[project.id]||[];
        const status=document.getElementById("toolStatus")?.textContent||"";
        return {
          activeProjectUnchanged:moncadProjectManager.currentProjectId===project.id &&
            moncadProjectManager.currentProjectName===project.name,
          activeDrawingUnchanged:elements.length===1 &&
            elements[0].id==="current-project-line" && roomCounter===2,
          libraryUnchanged:storedLibrary.length===1 &&
            storedLibrary[0].id===project.id &&
            storedLibrary[0].elements[0].id==="current-project-line",
          historyUnchanged:versions.length===1 &&
            versions[0].versionId===oldVersion.versionId,
          noFalseSuccess:!status.toLowerCase().includes("previous version restored"),
          reportsFailure:/fail|unavailable|kept|preserv/i.test(status),
          status
        };
      } finally {
        Storage.prototype.setItem=originalSetItem;
        window.confirm=originalConfirm;
      }
    });
    assert(restoreFailureResult.activeProjectUnchanged &&
      restoreFailureResult.activeDrawingUnchanged &&
      restoreFailureResult.libraryUnchanged &&
      restoreFailureResult.historyUnchanged &&
      restoreFailureResult.noFalseSuccess &&
      restoreFailureResult.reportsFailure,
      "Failed Version History restore changed active data or reported success: "+
        JSON.stringify(restoreFailureResult));
    console.log("PASS: failed Version History restore preserves the active drawing and saved project, adds no restore snapshot, and reports failure.");
  } finally {
    await page.evaluate(({keys,previous}) => {
      if(previous.library===null)localStorage.removeItem(keys.library); else localStorage.setItem(keys.library,previous.library);
      if(previous.recovery===null)localStorage.removeItem(keys.recovery); else localStorage.setItem(keys.recovery,previous.recovery);
      if(previous.versions===null)localStorage.removeItem(keys.versions); else localStorage.setItem(keys.versions,previous.versions);
      moncadProjectManager.currentProjectId=previous.id;
      moncadProjectManager.currentProjectName=previous.name;
      elements.splice(0,elements.length,...previous.elements);
      roomCounter=previous.roomCounter;
      if(previous.building!==null && typeof moncadBuilding!=="undefined") moncadBuilding=previous.building;
      if(previous.layers!==null && typeof moncadLayers!=="undefined") moncadLayers=previous.layers;
      if(previous.activeLayer!==null && typeof activeLayer!=="undefined") activeLayer=previous.activeLayer;
      renderCanvas();
    },versionRestoreFailureSetup);
  }

  const versionHistoryIntegritySetup = await page.evaluate(() => ({
    key: moncadProjectManager.versionKey,
    previous: localStorage.getItem(moncadProjectManager.versionKey)
  }));
  try {
    const versionHistoryIntegrity = await page.evaluate(() => {
      const key = moncadProjectManager.versionKey;
      const projectId = moncadProjectManager.currentProjectId;
      const validVersion = {versionId:"version-valid",versionLabel:"Valid",savedAt:new Date().toISOString(),elements:[{id:"valid-line",type:"line"}]};
      const cases = [
        {name:"null",raw:"null"},
        {name:"array",raw:"[]"},
        {name:"number",raw:"42"},
        {name:"string",raw:'"unexpected"'},
        {name:"malformed-json",raw:"{broken"}
      ];
      const roots = cases.map(test => {
        localStorage.setItem(key,test.raw);
        const result = moncadGetVersionHistory();
        return {name:test.name,isObject:!!result&&typeof result==="object"&&!Array.isArray(result),empty:Object.keys(result).length===0};
      });
      const malformedRecords = [
        null,
        "unexpected",
        [],
        {versionLabel:"Missing ID",elements:[]},
        {versionId:"missing-elements"},
        {versionId:"wrong-elements",elements:{not:"an array"}},
        validVersion
      ];
      const stored = {};
      stored[projectId] = malformedRecords;
      stored["invalid-project-entry"] = {not:"an array"};
      localStorage.setItem(key,JSON.stringify(stored));
      const normalized = moncadGetVersionHistory();
      return {
        roots,
        validVersionKept:normalized[projectId]?.length===1 && normalized[projectId][0].versionId==="version-valid",
        invalidProjectEntryDropped:!Object.prototype.hasOwnProperty.call(normalized,"invalid-project-entry"),
        validProjectIsArray:Array.isArray(normalized[projectId])
      };
    });
    assert(versionHistoryIntegrity.roots.length===5 &&
      versionHistoryIntegrity.roots.every(item=>item.isObject&&item.empty) &&
      versionHistoryIntegrity.validVersionKept &&
      versionHistoryIntegrity.invalidProjectEntryDropped &&
      versionHistoryIntegrity.validProjectIsArray,
      "Version History did not normalize malformed storage roots or filter invalid records while preserving a valid snapshot: "+JSON.stringify(versionHistoryIntegrity));
    console.log("PASS: Version History normalizes malformed storage roots, removes invalid project entries and incomplete snapshots, and preserves valid versions.");
  } finally {
    await page.evaluate(({key,previous}) => {
      if(previous===null)localStorage.removeItem(key);
      else localStorage.setItem(key,previous);
    },versionHistoryIntegritySetup);
  }

  const versionDateSetup = await page.evaluate(() => ({
    key: moncadProjectManager.versionKey,
    previous: localStorage.getItem(moncadProjectManager.versionKey)
  }));
  try {
    const versionDateLabels = await page.evaluate(() => {
      const key = moncadProjectManager.versionKey;
      const makeVersion = (id, savedAt) => ({
        versionId:id, versionLabel:id, savedAt,
        elements:[{id:id+"-geometry",type:"line"}]
      });
      const history = {};
      history[moncadProjectManager.currentProjectId] = [
        makeVersion("version-date-invalid", "not-a-date"),
        makeVersion("version-date-missing", undefined),
        makeVersion("version-date-valid", new Date().toISOString())
      ];
      localStorage.setItem(key, JSON.stringify(history));
      moncadBuildProjectWindow();
      moncadRefreshVersionHistory();
      return Array.from(document.querySelectorAll("#moncadVersionList > div")).map(row => ({
        name: row.querySelector("strong")?.textContent,
        date: row.querySelector("div")?.textContent,
        restore: row.querySelector("button")?.textContent
      }));
    });
    const unknownVersionDates = versionDateLabels.filter(item =>
      item.name === "version-date-invalid" || item.name === "version-date-missing"
    );
    assert(unknownVersionDates.length === 2 &&
      unknownVersionDates.every(item => item.date === "Unknown") &&
      versionDateLabels.some(item => item.name === "version-date-valid" &&
        item.date && item.date !== "Unknown") &&
      versionDateLabels.every(item => item.restore === "Restore This Version"),
      "Version History did not safely label invalid/missing dates, preserve valid dates, or retain restore controls: " +
        JSON.stringify(versionDateLabels));
    console.log("PASS: Version History labels invalid and missing save dates as Unknown, formats valid dates, and retains restore controls.");
  } finally {
    await page.evaluate(({key, previous}) => {
      if (previous === null) localStorage.removeItem(key);
      else localStorage.setItem(key, previous);
      document.getElementById("moncadProjectWindow")?.remove();
    }, versionDateSetup);
  }

  /* Wait for the in-session recovery timer, then verify it wrote a recent
     snapshot without requiring a page close or reload. */
  await page.waitForTimeout(16000);
  const periodicRecovery = await page.evaluate(() => {
    const key = moncadProjectManager.recoveryKey;
    const recovery = JSON.parse(localStorage.getItem(key) || "{}");
    const snapshot = recovery[moncadProjectManager.currentProjectId];
    return {
      timerStarted: !!window.monCADRecoveryCaptureTimer,
      intervalMs: window.monCADRecoveryCaptureIntervalMs,
      snapshotExists: !!snapshot,
      snapshotAgeMs: snapshot ? Date.now() - new Date(snapshot.updatedAt).getTime() : null
    };
  });
  assert(periodicRecovery.timerStarted && periodicRecovery.intervalMs === 15000 &&
    periodicRecovery.snapshotExists && periodicRecovery.snapshotAgeMs >= 0 &&
    periodicRecovery.snapshotAgeMs < 10000,
    "Periodic recovery did not write a recent in-session snapshot: " + JSON.stringify(periodicRecovery));
  console.log("PASS: periodic recovery timer writes a recent local project snapshot while the editor remains open.");

  /* A tab becoming hidden should trigger an immediate recovery snapshot. */
  const visibilityRecovery = await page.evaluate(() => {
    const key = moncadProjectManager.recoveryKey;
    const recovery = JSON.parse(localStorage.getItem(key) || "{}");
    const projectId = moncadProjectManager.currentProjectId;
    const snapshot = recovery[projectId];
    if (!snapshot) return { ok:false, reason:"No baseline recovery snapshot exists." };
    snapshot.updatedAt = new Date(Date.now() - 60000).toISOString();
    recovery[projectId] = snapshot;
    localStorage.setItem(key, JSON.stringify(recovery));
    Object.defineProperty(document, "visibilityState", {
      configurable:true,
      value:"hidden"
    });
    document.dispatchEvent(new Event("visibilitychange"));
    const updated = JSON.parse(localStorage.getItem(key) || "{}")[projectId];
    const ageMs = updated ? Date.now() - new Date(updated.updatedAt).getTime() : null;
    return { ok:!!updated && ageMs >= 0 && ageMs < 10000, ageMs };
  });
  assert(visibilityRecovery.ok,
    "Hiding the editor tab did not trigger an immediate recovery snapshot: " + JSON.stringify(visibilityRecovery));
  console.log("PASS: document visibilitychange triggers an immediate local recovery snapshot when the editor tab becomes hidden.");

  /* A storage quota failure must be reported as a failed recovery capture. */
  const storageFailureRecovery = await page.evaluate(() => {
    const key = moncadProjectManager.recoveryKey;
    const originalSetItem = Storage.prototype.setItem;
    let captureResult = null;
    let statusText = "";
    try {
      Storage.prototype.setItem = function(storageKey, value) {
        if (storageKey === key) {
          throw new DOMException("Simulated storage quota exceeded", "QuotaExceededError");
        }
        return originalSetItem.call(this, storageKey, value);
      };
      captureResult = moncadCaptureRecoveryIfNeeded();
      statusText = document.getElementById("toolStatus")?.textContent || "";
    } finally {
      Storage.prototype.setItem = originalSetItem;
    }
    return {
      captureResult,
      statusText,
      reportedFailure: /storage unavailable or full|export a backup/i.test(statusText)
    };
  });
  assert(storageFailureRecovery.captureResult === false && storageFailureRecovery.reportedFailure,
    "Recovery storage failure was not returned and reported clearly: " + JSON.stringify(storageFailureRecovery));
  console.log("PASS: recovery capture returns failure and reports a clear message when browser storage is full.");

  /* Benchmark the complete recovery save path, including localStorage writes.
     Restore the original drawing and recovery record after each test. */
  const recoveryBenchmark = await page.evaluate(() => {
    const originalElements = elements.slice();
    const recoveryKey = moncadProjectManager.recoveryKey;
    const previousRecovery = localStorage.getItem(recoveryKey);
    const results = [];
    try {
      [500, 2500, 5000].forEach(count => {
        const synthetic = Array.from({length:count}, (_, index) => ({
          id:"benchmark-line-" + index,
          type:"line",
          x1:index * 2,
          y1:index % 97,
          x2:index * 2 + 120,
          y2:index % 97 + 80,
          stroke:"#ffffff",
          strokeWidth:2,
          layer:"Walls",
          visible:true,
          locked:false,
          metadata:{source:"recovery-benchmark",revision:1}
        }));
        elements.splice(0, elements.length, ...synthetic);
        const started = performance.now();
        const saveSucceeded = moncadSaveRecoverySnapshot();
        const elapsedMs = performance.now() - started;
        const recovery = JSON.parse(localStorage.getItem(recoveryKey) || "{}");
        const saved = recovery[moncadProjectManager.currentProjectId];
        const serialized = saved ? JSON.stringify(saved) : "";
        results.push({
          elements:count,
          saveSucceeded,
          serializedBytes:new TextEncoder().encode(serialized).length,
          elapsedMs:Number(elapsedMs.toFixed(2)),
          snapshotCount:saved && Array.isArray(saved.elements) ? saved.elements.length : 0
        });
      });
    } finally {
      elements.splice(0, elements.length, ...originalElements);
      if (previousRecovery === null) localStorage.removeItem(recoveryKey);
      else localStorage.setItem(recoveryKey, previousRecovery);
      renderCanvas();
    }
    return results;
  });
  assert(recoveryBenchmark.length === 3 &&
    recoveryBenchmark.every(result => result.saveSucceeded &&
      result.snapshotCount === result.elements && result.serializedBytes > 0),
    "Full recovery save benchmark failed or produced incomplete snapshots: " + JSON.stringify(recoveryBenchmark));
  console.log("PASS: full recovery save benchmark including localStorage writes completed: " + JSON.stringify(recoveryBenchmark));

  const recoverySetup = await page.evaluate(() => {
    const key=moncadProjectManager.recoveryKey;
    const previous=localStorage.getItem(key);
    const snapshot={
      id:"interrupted-session-recovery-test",
      name:"Interrupted Session Recovery Test",
      createdAt:new Date().toISOString(),
      updatedAt:new Date(Date.now()+60000).toISOString(),
      roomCounter:1,
      elements:[
        {id:"recovery-room",type:"room",name:"Recovered Room"},
        {id:"recovery-switch",type:"electrical",electricalKind:"switch",name:"Recovered Switch",
          roomId:"recovery-room",connectedLightIds:["recovery-light-1","recovery-light-2"],circuitRef:"E7",circuit:"E7"},
        {id:"recovery-light-1",type:"electrical",electricalKind:"ceiling-light",name:"Recovered Light 1",
          roomId:"recovery-room",circuitRef:"E7",circuit:"E7"},
        {id:"recovery-light-2",type:"electrical",electricalKind:"wall-light",name:"Recovered Light 2",
          roomId:"recovery-room",circuitRef:"E7",circuit:"E7"}
      ],
      building:null,
      layers:[],
      activeLayer:"Walls"
    };
    const otherSnapshot={
      id:"another-interrupted-project",
      name:"Separate Plumbing Project",
      createdAt:new Date().toISOString(),
      updatedAt:new Date(Date.now()+30000).toISOString(),
      roomCounter:1,
      elements:[
        {id:"plumbing-room",type:"room",name:"Plumbing Room"},
        {id:"plumbing-fixture",type:"plumbing",name:"Separate Fixture",roomId:"plumbing-room"}
      ],
      building:null,
      layers:[],
      activeLayer:"Plumbing"
    };
    localStorage.setItem(key,JSON.stringify({
      [snapshot.id]:snapshot,
      [otherSnapshot.id]:otherSnapshot
    }));
    return {key,previous,otherProjectId:otherSnapshot.id};
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#ribbon").waitFor({state:"attached",timeout:15000});
  const recoveryBeforeCommand=await page.evaluate(({key}) => ({
    key,
    storedRecoveryIds:Object.keys(JSON.parse(localStorage.getItem(key)||"{}")),
    configuredKey:moncadProjectManager.recoveryKey
  }),recoverySetup);
  await page.evaluate(() => handleMenuAction("Recover Work"));
  const pickerState=await page.evaluate(() => ({
    visible:!!document.getElementById("moncadRecoveryPicker"),
    choices:Array.from(document.querySelectorAll("#moncadRecoverySnapshotList [data-recovery-id]"))
      .map(button=>({id:button.getAttribute("data-recovery-id"),label:button.textContent}))
  }));
  assert(pickerState.visible &&
    pickerState.choices.some(choice=>choice.id==="interrupted-session-recovery-test") &&
    pickerState.choices.some(choice=>choice.id==="another-interrupted-project"),
    "Recover Work did not show both separate project snapshots: "+JSON.stringify(pickerState));
  await page.locator('#moncadRecoverySnapshotList [data-recovery-id="interrupted-session-recovery-test"]').click();
  const recoveryResult=await page.evaluate(({key,previous,otherProjectId})=>{
    try {
      const recoveryData=JSON.parse(localStorage.getItem(key)||"{}");
      const sw=elements.find(item=>item.id==="recovery-switch");
      const light1=elements.find(item=>item.id==="recovery-light-1");
      const light2=elements.find(item=>item.id==="recovery-light-2");
      const links=typeof moncadGetCircuitConnections==="function"?moncadGetCircuitConnections():[];
      const noForeignElements=!elements.some(item=>item.id==="plumbing-room"||item.id==="plumbing-fixture");
      return {
        ok:moncadProjectManager.currentProjectId==="interrupted-session-recovery-test" &&
          elements.length===4 && sw?.connectedLightIds?.length===2 &&
          light1?.circuitRef==="E7" && light2?.circuitRef==="E7" &&
          links.length===2 && links.every(link=>link.circuit==="E7") &&
          noForeignElements && !!recoveryData[otherProjectId],
        projectName:moncadProjectManager.currentProjectName,
        elementCount:elements.length,
        storedRecoveryIds:Object.keys(recoveryData),
        restoredConnections:links.length,
        circuitReferences:[light1?.circuitRef,light2?.circuitRef],
        noForeignElements
      };
    } finally {
      if(previous===null)localStorage.removeItem(key);
      else localStorage.setItem(key,previous);
    }
  },recoverySetup);
  assert(recoveryResult.ok,"Project-specific recovery mixed or failed to restore the selected interrupted session: "+JSON.stringify({before:recoveryBeforeCommand,after:recoveryResult}));
  console.log("PASS: Recover Work presents separate project snapshots; selecting one restores only its geometry and E7 circuit links while preserving the other project's recovery snapshot.");
  const cancelRecoverySetup=await page.evaluate(() => {
    const key=moncadProjectManager.recoveryKey;
    const previous=localStorage.getItem(key);
    const currentProjectId=moncadProjectManager.currentProjectId;
    const currentElementIds=elements.map(item=>item.id).sort();
    const snapshots={
      "cancel-test-project-a":{id:"cancel-test-project-a",name:"Cancel Test Project A",updatedAt:new Date().toISOString(),elements:[{id:"cancel-a",type:"line"}]},
      "cancel-test-project-b":{id:"cancel-test-project-b",name:"Cancel Test Project B",updatedAt:new Date().toISOString(),elements:[{id:"cancel-b",type:"line"}]}
    };
    localStorage.setItem(key,JSON.stringify(snapshots));
    return {key,previous,currentProjectId,currentElementIds,snapshotStorage:JSON.stringify(snapshots)};
  });
  try {
    await page.evaluate(() => handleMenuAction("Recover Work"));
    assert.equal(await page.locator("#moncadRecoveryPicker").count(),1,"Recover Work did not open the picker for Cancel test.");
    await page.locator("#moncadCancelRecovery").click();
    const cancelRecoveryResult=await page.evaluate(({key,currentProjectId,currentElementIds,snapshotStorage}) => ({
      pickerClosed:!document.getElementById("moncadRecoveryPicker"),
      sameProject:moncadProjectManager.currentProjectId===currentProjectId,
      sameElements:JSON.stringify(elements.map(item=>item.id).sort())===JSON.stringify(currentElementIds),
      snapshotsUnchanged:localStorage.getItem(key)===snapshotStorage
    }),cancelRecoverySetup);
    assert(cancelRecoveryResult.pickerClosed && cancelRecoveryResult.sameProject &&
      cancelRecoveryResult.sameElements && cancelRecoveryResult.snapshotsUnchanged,
      "Cancel changed the current drawing or recovery snapshots: "+JSON.stringify(cancelRecoveryResult));
    console.log("PASS: Cancel closes the recovery picker without changing the active project, drawing elements, or saved recovery snapshots.");
  const corruptRecoveryRootSetup=await page.evaluate(() => {
    const key=moncadProjectManager.recoveryKey;
    const previous=localStorage.getItem(key);
    localStorage.setItem(key,"null");
    return {key,previous};
  });
  try {
    await page.evaluate(() => handleMenuAction("Recover Work"));
    const nullRootRecoveryResult=await page.evaluate(() => ({
      pickerVisible:!!document.getElementById("moncadRecoveryPicker"),
      status:document.getElementById("toolStatus")?.textContent||""
    }));
    assert(!nullRootRecoveryResult.pickerVisible &&
      nullRootRecoveryResult.status.includes("No recovery snapshots found"),
      "A null recovery-storage root did not safely report that no snapshots were found: "+JSON.stringify(nullRootRecoveryResult));
    const normalizedSaveResult=await page.evaluate(() => {
      localStorage.setItem(moncadProjectManager.recoveryKey,"null");
      const saved=moncadSaveRecoverySnapshot();
      const stored=JSON.parse(localStorage.getItem(moncadProjectManager.recoveryKey)||"null");
      return {
        saved,
        isObject:!!stored&&typeof stored==="object"&&!Array.isArray(stored),
        currentProjectPresent:!!stored&&!!stored[moncadProjectManager.currentProjectId]&&
          Array.isArray(stored[moncadProjectManager.currentProjectId].elements)
      };
    });
    assert(normalizedSaveResult.saved && normalizedSaveResult.isObject && normalizedSaveResult.currentProjectPresent,
      "Saving recovery over a null storage root did not rebuild a valid recovery store: "+JSON.stringify(normalizedSaveResult));
    console.log("PASS: recovery read and save safely normalize a null or invalid top-level storage value without crashing or losing the new snapshot.");
  } finally {
    await page.evaluate(({key,previous})=>{
      if(previous===null)localStorage.removeItem(key);
      else localStorage.setItem(key,previous);
    },corruptRecoveryRootSetup);
  }

  const recoveryRootVariantsSetup=await page.evaluate(() => {
    const key=moncadProjectManager.recoveryKey;
    const previous=localStorage.getItem(key);
    return {key,previous};
  });
  try {
    const rootVariants=await page.evaluate(() => {
      const key=moncadProjectManager.recoveryKey;
      const cases=[
        {name:"null",raw:"null"},
        {name:"array",raw:"[]"},
        {name:"number",raw:"42"},
        {name:"string",raw:'"unexpected"'},
        {name:"malformed-json",raw:"{broken"}
      ];
      return cases.map(test=>{
        localStorage.setItem(key,test.raw);
        const before=moncadGetRecoveryStore();
        const validRoot=!!before&&typeof before==="object"&&!Array.isArray(before);
        const saved=moncadSaveRecoverySnapshot();
        let after;
        try{after=JSON.parse(localStorage.getItem(key)||"null");}catch(e){after=null;}
        return {
          name:test.name,
          validRoot,
          saved,
          rebuilt:!!after&&typeof after==="object"&&!Array.isArray(after)&&
            !!after[moncadProjectManager.currentProjectId]&&
            Array.isArray(after[moncadProjectManager.currentProjectId].elements)
        };
      });
    });
    assert(rootVariants.every(item=>item.validRoot&&item.saved&&item.rebuilt),
      "Recovery storage did not safely normalize every malformed root variant: "+JSON.stringify(rootVariants));
    console.log("PASS: recovery storage normalizes null, array, number, string and malformed-JSON roots and successfully writes a valid project snapshot.");
  } finally {
    await page.evaluate(({key,previous})=>{
      if(previous===null)localStorage.removeItem(key);
      else localStorage.setItem(key,previous);
    },recoveryRootVariantsSetup);
  }

  const invalidSnapshotSetup=await page.evaluate(() => {
    const key=moncadProjectManager.recoveryKey;
    const previous=localStorage.getItem(key);
    const now=new Date().toISOString();
    localStorage.setItem(key,JSON.stringify({
      "valid-recovery-a":{id:"valid-recovery-a",name:"Valid Recovery A",updatedAt:now,elements:[{id:"valid-a",type:"line"}]},
      "valid-recovery-b":{id:"valid-recovery-b",name:"Valid Recovery B",updatedAt:now,elements:[{id:"valid-b",type:"line"}]},
      "missing-elements":{id:"missing-elements",name:"Invalid Missing Elements",updatedAt:now},
      "wrong-elements-type":{id:"wrong-elements-type",name:"Invalid Elements Type",updatedAt:now,elements:{not:"an array"}},
      "null-snapshot":null
    }));
    return {key,previous};
  });
  try {
    await page.evaluate(() => handleMenuAction("Recover Work"));
    const filteredRecoveryChoices=await page.locator("#moncadRecoverySnapshotList [data-recovery-id]").evaluateAll(nodes=>nodes.map(node=>node.getAttribute("data-recovery-id")));
    assert.deepEqual(filteredRecoveryChoices.sort(),["valid-recovery-a","valid-recovery-b"],
      "Recovery picker displayed invalid snapshots or hid valid ones: "+JSON.stringify(filteredRecoveryChoices));
    await page.locator("#moncadCancelRecovery").click();
    console.log("PASS: recovery picker excludes missing, malformed, and null snapshots while retaining valid project snapshots.");

  const recoverySortSetup=await page.evaluate(() => {
    const key=moncadProjectManager.recoveryKey;
    const previous=localStorage.getItem(key);
    const now=Date.now();
    const makeSnapshot=(id,updatedAt)=>({
      id,name:id,updatedAt,elements:[{id:id+"-element",type:"line"}]
    });
    localStorage.setItem(key,JSON.stringify({
      "sort-old-valid":makeSnapshot("sort-old-valid",new Date(now-60000).toISOString()),
      "sort-invalid-date":makeSnapshot("sort-invalid-date","not-a-date"),
      "sort-new-valid":makeSnapshot("sort-new-valid",new Date(now).toISOString()),
      "sort-missing-date":makeSnapshot("sort-missing-date",undefined)
    }));
    return {key,previous};
  });
  try {
    await page.evaluate(() => handleMenuAction("Recover Work"));
    const sortedRecoveryChoices=await page.locator("#moncadRecoverySnapshotList [data-recovery-id]").evaluateAll(nodes=>
      nodes.map(node=>node.getAttribute("data-recovery-id"))
    );
    assert.deepEqual(sortedRecoveryChoices,
      ["sort-new-valid","sort-old-valid","sort-invalid-date","sort-missing-date"],
      "Recovery snapshots with invalid or missing dates were not placed after valid dated snapshots: "+JSON.stringify(sortedRecoveryChoices));
    const unknownDateLabels=await page.locator("#moncadRecoverySnapshotList [data-recovery-id]").evaluateAll(nodes=>
      nodes.filter(node=>/sort-invalid-date|sort-missing-date/.test(node.getAttribute("data-recovery-id")))
        .map(node=>node.parentElement.textContent)
    );
    assert(unknownDateLabels.length===2 && unknownDateLabels.every(label=>label.includes("Last snapshot: Unknown")),
      "Recovery picker did not label invalid or missing snapshot dates as Unknown: "+JSON.stringify(unknownDateLabels));
    await page.locator("#moncadCancelRecovery").click();
    console.log("PASS: recovery picker sorts valid snapshot dates newest-first and safely places invalid or missing dates last with an Unknown label.");
  } finally {
    await page.evaluate(({key,previous})=>{
      if(previous===null)localStorage.removeItem(key);
      else localStorage.setItem(key,previous);
    },recoverySortSetup);
  }

  } finally {
    await page.evaluate(({key,previous}) => {
      if(previous===null)localStorage.removeItem(key);
      else localStorage.setItem(key,previous);
    },invalidSnapshotSetup);
  }

  } finally {
    await page.evaluate(({key,previous}) => {
      if(previous===null)localStorage.removeItem(key);
      else localStorage.setItem(key,previous);
    },cancelRecoverySetup);
  }


  await page.waitForTimeout(500);
  assert.equal(pageErrors.length, 0, `Uncaught browser errors:\\n${pageErrors.join("\\n")}`);

  console.log("PASS: welcome page loaded.");
  console.log("PASS: Skip animation opens the account screen.");
  console.log("PASS: Sign Up and Log In tabs switch.");
  console.log("PASS: developer testing access opens editor.html.");
  console.log("PASS: editor ribbon and design canvas are present.");
  console.log(`PASS: geometry regression suite (${geometry.passed}/${geometry.total}).`);
  console.log(`PASS: geometry recognition suite (${recognition.passed}/${recognition.passed + recognition.failed}).`);
  console.log("PASS: Smart Builder generated a 10 m × 10 m building with 2.80 m external walls, 0.15 m thickness, four connected wall segments, and 16 associative wall-chain/overall dimensions.");
  console.log("PASS: no uncaught browser JavaScript errors.");
} finally {
  await browser.close();
}
