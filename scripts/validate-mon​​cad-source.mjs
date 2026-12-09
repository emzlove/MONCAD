import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const root = process.cwd();
const htmlFiles = ["index.html", "editor.html"];
const externalScripts = new Set();
const inlineScripts = [];

function fail(message) {
  console.error("FAIL:", message);
  process.exitCode = 1;
}

for (const htmlFile of htmlFiles) {
  if (!fs.existsSync(path.join(root, htmlFile))) {
    fail(`Missing required page: ${htmlFile}`);
    continue;
  }

  const html = fs.readFileSync(path.join(root, htmlFile), "utf8");
  const scriptTag = /<script\\b([^>]*)>([\\s\\S]*?)<\\/script\\s*>/gi;
  let match;
  let index = 0;

  while ((match = scriptTag.exec(html)) !== null) {
    const attrs = match[1] || "";
    const body = match[2] || "";
    const srcMatch = attrs.match(/\\bsrc\\s*=\\s*["']([^"']+)["']/i);
    const typeMatch = attrs.match(/\\btype\\s*=\\s*["']([^"']+)["']/i);

    if (srcMatch) {
      const src = srcMatch[1].split(/[?#]/)[0];
      if (/^(https?:)?\\/\\//i.test(src) || src.startsWith("data:")) continue;
      externalScripts.add(path.resolve(path.dirname(path.join(root, htmlFile)), src));
    } else if (body.trim() && (!typeMatch || /^(text|application)\\/(javascript|ecmascript)$/i.test(typeMatch[1]))) {
      inlineScripts.push({ file: htmlFile, index, code: body });
    }
    index += 1;
  }
}

for (const file of externalScripts) {
  if (!fs.existsSync(file)) fail(`Missing local script referenced by HTML: ${path.relative(root, file)}`);
}

const jsFiles = new Set([
  ...externalScripts,
  ...["moncad-drawing-generator.js", "moncad-engineering-library.js", "moncad-foundation-basement.js", "moncad-basement-layout.js"]
    .map(file => path.resolve(root, file))
]);

for (const file of jsFiles) {
  if (!fs.existsSync(file)) continue;
  const result = spawnSync(process.execPath, ["--check"], {
    input: fs.readFileSync(file, "utf8"),
    encoding: "utf8"
  });
  if (result.status !== 0) {
    fail(`JavaScript syntax error in ${path.relative(root, file)}\\n${result.stderr || result.stdout}`);
  } else {
    console.log("Syntax OK:", path.relative(root, file));
  }
}

for (const item of inlineScripts) {
  const result = spawnSync(process.execPath, ["--check"], {
    input: item.code,
    encoding: "utf8"
  });
  if (result.status !== 0) {
    fail(`Inline JavaScript syntax error in ${item.file} script #${item.index + 1}\\n${result.stderr || result.stdout}`);
  }
}

if (process.exitCode) {
  console.error("MONCAD source validation failed.");
} else {
  console.log(`MONCAD source validation passed: ${htmlFiles.length} HTML pages, ${jsFiles.size} JavaScript files, ${inlineScripts.length} inline script blocks.`);
}
