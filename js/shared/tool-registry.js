/* MONCAD CENTRAL TOOL REGISTRY
 * Source of truth for command identity, workspace ownership and declared status.
 * This module does not implement commands; it describes and routes existing tools.
 */
(function (window) {
  "use strict";
  if (window.MONCAD_TOOL_REGISTRY) return;

  var records = Object.create(null);
  var groups = [];
  var smartBuilderIds = new Set([
    "planned-smart-wall-builder","planned-smart-room-builder","planned-smart-openings",
    "planned-foundation-builder","planned-structural-grid-builder",
    "planned-quantity-takeoff","planned-material-estimator","planned-building-wizard"
  ]);

  var partialIds = new Set([
    "planned-polyline","planned-layers","planned-snap","planned-properties",
    "planned-styles","planned-zoom-in","planned-zoom-out","planned-fit"
  ]);

  function statusFor(id) {
    if (partialIds.has(id)) return "partial";
    if (String(id).indexOf("planned-") === 0) return "planned";
    return "needs-validation";
  }

  function studioFor(groupName) {
    if (groupName === "Fashion Studio") return "fashion";
    if (groupName === "Shared Workspace" || groupName === "File & Drawing" ||
        groupName === "Collaboration & Utilities") return "shared";
    return "architecture";
  }

  function normalize(record) {
    return {
      id: String(record.id),
      label: String(record.label || record.id),
      icon: String(record.icon || ""),
      studio: record.studio || studioFor(record.group),
      category: String(record.category || record.group || "Uncategorized"),
      group: String(record.group || "Uncategorized"),
      handler: record.handler || "activateTool",
      status: record.status || statusFor(record.id),
      settingsPanel: record.settingsPanel || null,
      dependencies: Array.isArray(record.dependencies) ? record.dependencies.slice() : [],
      source: record.source || "editor.html",
      notes: record.notes || ""
    };
  }

  function add(record) {
    var item = normalize(record);
    if (!item.id) return null;
    if (records[item.id]) {
      /* Keep first stable identity; collect duplicate labels for audit visibility. */
      var prior = records[item.id];
      prior.duplicateLabels = prior.duplicateLabels || [];
      if (prior.label !== item.label && prior.duplicateLabels.indexOf(item.label) < 0) {
        prior.duplicateLabels.push(item.label);
      }
      return prior;
    }
    records[item.id] = item;
    return item;
  }

  function registerRibbon(toolGroups, smartBuilderTools) {
    groups = [];
    (Array.isArray(toolGroups) ? toolGroups : []).forEach(function (group) {
      var groupRecord = { name: group.name, studio: studioFor(group.name), tools: [] };
      (Array.isArray(group.tools) ? group.tools : []).forEach(function (tuple) {
        var item = add({
          icon: tuple[0], label: tuple[1], id: tuple[2],
          group: group.name, category: group.name,
          studio: studioFor(group.name),
          settingsPanel: "contextual-tool-settings"
        });
        if (item) groupRecord.tools.push(item.id);
      });
      groups.push(groupRecord);
    });
    (Array.isArray(smartBuilderTools) ? smartBuilderTools : []).forEach(function (tuple) {
      add({
        icon: tuple[0], label: tuple[1], id: tuple[2],
        group: "Smart Builder", category: "Building & Engineering",
        studio: "architecture", handler: "activateTool",
        status: smartBuilderIds.has(tuple[2]) ? "planned" : statusFor(tuple[2]),
        notes: "Smart Builder command currently routes to planned-command fallback."
      });
    });
    return list();
  }

  function get(id) { return records[id] || null; }
  function getStatus(id) {
    var item = get(id);
    return item ? item.status : statusFor(id);
  }
  function list(filter) {
    var values = Object.keys(records).map(function (id) { return records[id]; });
    if (!filter) return values;
    return values.filter(function (item) {
      return (!filter.studio || item.studio === filter.studio) &&
        (!filter.category || item.category === filter.category) &&
        (!filter.status || item.status === filter.status);
    });
  }
  function fashionCategory(id) {
    var value = String(id || "").toLowerCase();
    if (/pattern|cutting/.test(value)) return "Pattern Development";
    if (/grading|size/.test(value)) return "Grading & Production";
    if (/production|cost|manufactur/.test(value)) return "Production";
    if (/colorway|fabric|material/.test(value)) return "Materials & Colorways";
    if (/collection|portfolio|showroom|lookbook/.test(value)) return "Collection & Portfolio";
    if (/measurement|customer|fit/.test(value)) return "Measurements & Fit";
    return "Design & Sketch";
  }

  function registerDomControls(selector, studio, idPattern) {
    var nodes = document.querySelectorAll(selector || "button[id]");
    var added = 0;
    Array.prototype.forEach.call(nodes, function (node) {
      if (!node || !node.id || (idPattern && !idPattern.test(node.id))) return;
      var label = (node.getAttribute("aria-label") || node.title || node.textContent || node.id)
        .replace(/\\s+/g, " ").trim();
      var item = add({
        id: node.id,
        label: label || node.id,
        group: studio === "fashion" ? "Fashion Studio" : "Shared Workspace",
        category: studio === "fashion" ? fashionCategory(node.id) : "Shared Workspace",
        studio: studio || "shared",
        handler: "DOM-bound control (handler trace pending)",
        status: "needs-validation",
        settingsPanel: node.closest(".panel-section, .fashion-tools, .fashion-main")?.id || null,
        source: "editor.html",
        notes: "Discovered from a DOM control. Verify its event binding and complete workflow before marking available."
      });
      if (item && item.id === node.id) added++;
    });
    return added;
  }

  function summary() {
    var counts = { total: 0, available: 0, partial: 0, planned: 0, needsValidation: 0 };
    list().forEach(function (item) {
      counts.total++;
      if (item.status === "available") counts.available++;
      else if (item.status === "partial") counts.partial++;
      else if (item.status === "planned") counts.planned++;
      else counts.needsValidation++;
    });
    return counts;
  }

  window.MONCAD_TOOL_REGISTRY = Object.freeze({
    version: "1.0.0",
    add: add,
    registerRibbon: registerRibbon,
    registerDomControls: registerDomControls,
    get: get,
    getStatus: getStatus,
    list: list,
    summary: summary
  });
})(window);
