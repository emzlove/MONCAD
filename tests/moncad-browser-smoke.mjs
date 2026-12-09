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
    const originalElements=elements;
    const room={id:"browser-room-dimension-refresh",type:"room",x:0,y:0,width:100,height:50,rotation:0};
    try {
      elements=[room];
      addDimensionsForRoom(room);
      const initial=elements.filter(item=>item&&item.type==="dimension"&&item.roomId===room.id);
      room.width=150;room.height=80;
      const resizeUpdated=refreshDimensionsForSource(room);
      const resized=initial.map(item=>({x1:item.x1,y1:item.y1,x2:item.x2,y2:item.y2,label:item.label}));
      room.rotation=90;
      const rotateUpdated=refreshDimensionsForSource(room);
      const rotated=initial.map(item=>({x1:item.x1,y1:item.y1,x2:item.x2,y2:item.y2,
        label:item.label,offsetX:item.offsetX,offsetY:item.offsetY}));
      return {initialCount:initial.length,resizeUpdated,rotateUpdated,resized,rotated};
    } finally { elements=originalElements; }
  });
  assert.equal(roomDimensionRefresh.initialCount,4,
    `Room dimension refresh fixture did not create four dimensions: ${JSON.stringify(roomDimensionRefresh)}`);
  assert.equal(roomDimensionRefresh.resizeUpdated,4);
  assert.equal(roomDimensionRefresh.rotateUpdated,4);
  assert.equal(roomDimensionRefresh.resized[0].label,await page.evaluate(()=>formatMeasurement(150)));
  assert.equal(roomDimensionRefresh.resized[1].label,await page.evaluate(()=>formatMeasurement(80)));
  assert.equal(roomDimensionRefresh.rotated[0].label,await page.evaluate(()=>formatMeasurement(150)));
  assert.equal(roomDimensionRefresh.rotated[1].label,await page.evaluate(()=>formatMeasurement(80)));
  assert(Math.abs(roomDimensionRefresh.rotated[0].x1-115)<1e-7&&
    Math.abs(roomDimensionRefresh.rotated[0].y1+35)<1e-7&&
    Math.abs(roomDimensionRefresh.rotated[0].x2-115)<1e-7&&
    Math.abs(roomDimensionRefresh.rotated[0].y2-115)<1e-7,
    `Room dimensions did not rotate with the resized room: ${JSON.stringify(roomDimensionRefresh)}`);
  console.log("PASS: room-linked dimensions refresh after width/height changes and rotate with the room geometry.");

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
