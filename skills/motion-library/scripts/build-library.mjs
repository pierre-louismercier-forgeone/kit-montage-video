#!/usr/bin/env node
// Build de la Motion Library (à lancer depuis la racine du projet Remotion) :
//   1. Scanne library/<section>/<slug>/index.md, parse et valide le frontmatter.
//   2. Rend les aperçus manquants ou périmés (preview.mp4 + poster.jpg) via les compos Demo-*.
//   3. Génère la waveform des sons.
//   4. Écrit library/index.json, library/index.md (catalogue lu par Claude) et library/gallery.html.
//
// Usage : node build-library.mjs [--no-render] [--force] [--check]
//   --check : n'écrit rien, vérifie que la librairie et le code sont synchro, exit 1 sinon.
// Dépendance : npm i -D yaml

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

// Résolu depuis le projet (et pas depuis le dossier du skill, qui peut être global).
let YAML;
try {
  YAML = createRequire(path.join(process.cwd(), "package.json"))("yaml");
} catch {
  console.error("Dépendance manquante : lance `npm i -D yaml` à la racine du projet.");
  process.exit(1);
}

const ROOT = process.cwd();
const LIB = path.join(ROOT, "library");
if (!fs.existsSync(LIB)) {
  console.error("Pas de dossier library/ ici : lance le script depuis la racine du projet (ou fais le setup du skill).");
  process.exit(1);
}

const CONFIG_PATH = path.join(LIB, "config.json");
const CONFIG = fs.existsSync(CONFIG_PATH) ? JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")) : {};
const ENTRY =
  CONFIG.remotionEntry ??
  ["src/index.ts", "src/index.tsx", "src/index.js", "src/index.jsx"].find((f) => fs.existsSync(path.join(ROOT, f))) ??
  "src/index.ts";
const DEMOS_DIR = path.join(ROOT, "src/library-demos");

const NO_RENDER = process.argv.includes("--no-render");
const FORCE = process.argv.includes("--force");
const CHECK = process.argv.includes("--check");

const SECTIONS = ["templates", "assets", "subtitles", "sounds"];
const LABELS = { templates: "Templates", assets: "Assets", subtitles: "Sous-titres", sounds: "Sons" };
const CATEGORIES = { templates: "template", assets: "asset", subtitles: "subtitle", sounds: "sound" };
const REQUIRED = ["name", "slug", "category", "tags", "whenToUse", "status"];
const REQUIRED_VISUAL = ["sourceFile", "demoComposition"];
const STATUSES = ["validated", "wip", "deprecated"];

const mtime = (p) => (fs.existsSync(p) ? fs.statSync(p).mtimeMs : 0);

function parseFiche(file) {
  const raw = fs.readFileSync(file, "utf8");
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: null, body: raw };
  return { data: YAML.parse(m[1]) ?? {}, body: m[2] };
}

// ---------------------------------------------------------------------------
// Waveform SVG d'un wav PCM 16 bits
// ---------------------------------------------------------------------------
function wavPeaks(file, bars = 160) {
  const buf = fs.readFileSync(file);
  if (buf.toString("ascii", 0, 4) !== "RIFF") throw new Error(`${file} n'est pas un WAV`);
  let offset = 12;
  let fmt = null;
  let data = null;
  while (offset + 8 <= buf.length) {
    const id = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    if (id === "fmt ") {
      fmt = { channels: buf.readUInt16LE(offset + 10), sampleRate: buf.readUInt32LE(offset + 12), bits: buf.readUInt16LE(offset + 22) };
    } else if (id === "data") {
      data = buf.subarray(offset + 8, offset + 8 + size);
    }
    offset += 8 + size + (size % 2);
  }
  if (!fmt || !data || fmt.bits !== 16) throw new Error(`${file} : seul le WAV PCM 16 bits est géré`);
  const frameBytes = 2 * fmt.channels;
  const frames = Math.floor(data.length / frameBytes);
  const per = Math.max(1, Math.floor(frames / bars));
  const peaks = Array.from({ length: bars }, (_, b) => {
    let peak = 0;
    for (let f = b * per; f < Math.min(frames, (b + 1) * per); f++) {
      peak = Math.max(peak, Math.abs(data.readInt16LE(f * frameBytes)));
    }
    return peak / 32768;
  });
  return { peaks, durationMs: Math.round((frames / fmt.sampleRate) * 1000) };
}

function waveformSvg(peaks) {
  const W = 1000, H = 200, gap = 2;
  const bw = W / peaks.length - gap;
  const rects = peaks
    .map((p, i) => {
      const h = Math.max(3, p * (H - 8));
      return `<rect x="${((i * W) / peaks.length).toFixed(1)}" y="${((H - h) / 2).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="2"/>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" fill="#e8e6e3">${rects}</svg>\n`;
}

// ---------------------------------------------------------------------------
// Renders Remotion
// ---------------------------------------------------------------------------
const remotion = (a) => execFileSync("npx", ["remotion", ...a], { cwd: ROOT, stdio: ["ignore", "inherit", "inherit"] });

function stale(target, item, dir) {
  if (FORCE) return true;
  const t = mtime(target);
  if (t === 0) return true;
  const deps = [
    path.join(dir, "index.md"),
    item.sourceFile ? path.join(ROOT, item.sourceFile) : null,
    path.join(DEMOS_DIR, "Demos.tsx"),
    path.join(DEMOS_DIR, "Root.tsx"),
  ].filter(Boolean);
  return deps.some((d) => mtime(d) > t);
}

// ---------------------------------------------------------------------------
// Scan
// ---------------------------------------------------------------------------
const items = [];
const errors = [];

for (const section of SECTIONS) {
  const sectionDir = path.join(LIB, section);
  if (!fs.existsSync(sectionDir)) continue;
  for (const slug of fs.readdirSync(sectionDir).sort()) {
    const dir = path.join(sectionDir, slug);
    const md = path.join(dir, "index.md");
    if (!fs.statSync(dir).isDirectory() || !fs.existsSync(md)) continue;
    const rel = `${section}/${slug}`;

    let parsed;
    try {
      parsed = parseFiche(md);
    } catch (e) {
      errors.push(`${rel} : YAML illisible (${e.message.split("\n")[0]})`);
      continue;
    }
    const { data: front, body } = parsed;
    if (!front) {
      errors.push(`${rel} : pas de frontmatter (bloc --- en tête de fichier)`);
      continue;
    }

    const required = section === "sounds" ? REQUIRED : [...REQUIRED, ...REQUIRED_VISUAL];
    for (const field of required) {
      if (front[field] === undefined || front[field] === null || front[field] === "") {
        errors.push(`${rel} : champ requis manquant "${field}"`);
      }
    }
    if (front.slug && front.slug !== slug) errors.push(`${rel} : slug "${front.slug}" différent du dossier "${slug}"`);
    if (front.category && front.category !== CATEGORIES[section]) {
      errors.push(`${rel} : category "${front.category}" incohérente avec la section ${section} (attendu ${CATEGORIES[section]})`);
    }
    if (front.status && !STATUSES.includes(front.status)) errors.push(`${rel} : status "${front.status}" invalide (${STATUSES.join(" | ")})`);
    if (front.tags && !Array.isArray(front.tags)) errors.push(`${rel} : tags doit être une liste [a, b]`);

    const item = {
      ...front,
      tags: Array.isArray(front.tags) ? front.tags.map(String) : [],
      whenToUse: String(front.whenToUse ?? "").trim(),
      dateValidated: front.dateValidated ? String(front.dateValidated).slice(0, 10) : undefined,
      section,
      dir: rel,
      notes: body.trim(),
    };

    if (section === "sounds") {
      const audio = front.audioFile ?? "sound.wav";
      const wav = path.join(dir, audio);
      if (!fs.existsSync(wav)) {
        errors.push(`${rel} : fichier audio "${audio}" introuvable`);
      } else {
        const svg = path.join(dir, "waveform.svg");
        try {
          const { peaks, durationMs } = wavPeaks(wav);
          if (!CHECK && (FORCE || mtime(svg) < mtime(wav))) {
            fs.writeFileSync(svg, waveformSvg(peaks));
            console.log(`♪  waveform  ${rel}`);
          }
          item.durationMs = front.durationMs ?? durationMs;
        } catch (e) {
          errors.push(`${rel} : ${e.message}`);
        }
        item.audio = `${rel}/${audio}`;
        if (fs.existsSync(svg)) item.waveform = `${rel}/waveform.svg`;
      }
    } else {
      const demo = front.demoComposition;
      const mp4 = path.join(dir, "preview.mp4");
      const poster = path.join(dir, "poster.jpg");
      if (demo && !NO_RENDER && !CHECK && errors.length === 0) {
        try {
          if (stale(mp4, item, dir)) {
            console.log(`🎬 render    ${rel}  (${demo})`);
            remotion(["render", ENTRY, demo, mp4, "--codec", "h264", "--crf", "28", "--muted", "--log=error"]);
          }
          if (stale(poster, item, dir)) {
            console.log(`🖼  poster    ${rel}`);
            remotion(["still", ENTRY, demo, poster, "--frame", String(front.posterFrame ?? 45), "--log=error"]);
          }
        } catch {
          errors.push(`${rel} : le render de ${demo} a échoué (compo enregistrée dans src/library-demos/Root.tsx et montée dans le Root principal ?)`);
        }
      }
      if (fs.existsSync(mp4)) item.preview = `${rel}/preview.mp4`;
      if (fs.existsSync(poster)) item.poster = `${rel}/poster.jpg`;
    }
    items.push(item);
  }
}

if (errors.length) {
  console.error(`\n✗ ${errors.length} problème(s) dans les fiches :`);
  for (const e of errors) console.error("  - " + e);
  process.exit(1);
}

// ---------------------------------------------------------------------------
// --check : la librairie et le code sont-ils synchro ?
// ---------------------------------------------------------------------------
if (CHECK) {
  const problems = [];
  const demoRootPath = path.join(DEMOS_DIR, "Root.tsx");
  const demoRoot = fs.existsSync(demoRootPath) ? fs.readFileSync(demoRootPath, "utf8") : "";
  const registered = [...demoRoot.matchAll(/id=["'](Demo-[\w-]+)["']/g)].map((m) => m[1]);

  for (const item of items) {
    const dir = path.join(LIB, item.dir);
    if (item.section === "sounds") {
      const svg = path.join(dir, "waveform.svg");
      if (mtime(svg) < mtime(path.join(dir, item.audioFile ?? "sound.wav"))) problems.push(`${item.dir} : waveform manquante ou périmée`);
      continue;
    }
    const src = path.join(ROOT, item.sourceFile);
    if (!fs.existsSync(src)) {
      problems.push(`${item.dir} : sourceFile "${item.sourceFile}" n'existe plus`);
      continue;
    }
    if (item.exportName) {
      const re = new RegExp(`export\\s+(const|function|class|default\\s+function)\\s+${item.exportName}\\b`);
      if (!re.test(fs.readFileSync(src, "utf8"))) problems.push(`${item.dir} : "${item.exportName}" n'est plus exporté par ${item.sourceFile}`);
    }
    if (!registered.includes(item.demoComposition)) problems.push(`${item.dir} : compo "${item.demoComposition}" absente de src/library-demos/Root.tsx`);
    for (const f of ["preview.mp4", "poster.jpg"]) {
      const target = path.join(dir, f);
      if (!fs.existsSync(target)) problems.push(`${item.dir} : ${f} manquant`);
      else if (stale(target, item, dir)) problems.push(`${item.dir} : ${f} plus vieux que le code`);
    }
  }

  const known = new Set(items.map((i) => i.demoComposition).filter(Boolean));
  for (const demo of registered) {
    if (!known.has(demo)) problems.push(`compo "${demo}" sans fiche : motion validé jamais ajouté à la librairie ?`);
  }

  const indexM = mtime(path.join(LIB, "index.json"));
  if (!indexM) problems.push("index.json absent");
  else if (items.some((i) => mtime(path.join(LIB, i.dir, "index.md")) > indexM)) problems.push("index.json plus vieux qu'une fiche");

  if (problems.length) {
    console.error(`✗ Librairie désynchronisée (${problems.length}), lance le build :`);
    for (const p of problems) console.error("  - " + p);
    process.exit(1);
  }
  console.log(`✓ Librairie synchro : ${items.length} item(s), ${registered.length} démo(s)`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Sorties : index.json, index.md, gallery.html
// ---------------------------------------------------------------------------
const counts = Object.fromEntries(SECTIONS.map((s) => [s, items.filter((i) => i.section === s).length]));
fs.writeFileSync(path.join(LIB, "index.json"), JSON.stringify({ generatedAt: new Date().toISOString(), counts, items }, null, 2));

const oneLine = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
let catalog = `# Motion Library : catalogue\n\n> Généré par build-library.mjs, ne pas éditer. Source de vérité : library/<section>/<slug>/index.md.\n> À lire avant chaque montage : réutiliser ou adapter un item avant d'en créer un nouveau.\n\n`;
for (const section of SECTIONS) {
  const list = items.filter((i) => i.section === section && i.status !== "deprecated");
  catalog += `## ${LABELS[section]} (${list.length})\n\n`;
  if (!list.length) catalog += "_Aucun pour l'instant._\n\n";
  for (const i of list) {
    catalog += `### ${i.name} \`${i.slug}\`${i.status === "wip" ? " (wip)" : ""}\n`;
    catalog += `- Quand : ${oneLine(i.whenToUse)}\n`;
    if (i.tags.length) catalog += `- Tags : ${i.tags.join(", ")}\n`;
    if (i.sourceFile) catalog += `- Code : \`${i.sourceFile}\`${i.exportName ? ` → \`${i.exportName}\`` : ""}\n`;
    if (i.props) catalog += `- Props : \`${oneLine(typeof i.props === "string" ? i.props : JSON.stringify(i.props))}\`\n`;
    if (i.audio) catalog += `- Fichier : \`library/${i.audio}\`${i.durationMs ? ` (${i.durationMs} ms)` : ""}\n`;
    catalog += `- Fiche : \`library/${i.dir}/index.md\`\n\n`;
  }
}
fs.writeFileSync(path.join(LIB, "index.md"), catalog);

const gallery = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Motion Library</title>
<style>
  :root { --bg:#0f0f10; --card:#18181a; --line:#2a2a2d; --fg:#ecebe8; --muted:#8e8c88; --accent:#e8e6e3; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--fg); font:15px/1.5 -apple-system, "SF Pro Text", Inter, system-ui, sans-serif; }
  header { padding:32px 24px 8px; max-width:1400px; margin:0 auto; display:flex; flex-wrap:wrap; gap:16px; align-items:end; justify-content:space-between; }
  h1 { margin:0; font-size:28px; letter-spacing:-0.02em; }
  .meta { color:var(--muted); font-size:13px; }
  .bar { display:flex; flex-wrap:wrap; gap:8px; }
  button, input { font:inherit; color:var(--fg); background:var(--card); border:1px solid var(--line); border-radius:999px; padding:7px 14px; }
  button { cursor:pointer; }
  button[aria-pressed="true"] { background:var(--fg); color:var(--bg); border-color:var(--fg); }
  input { border-radius:10px; min-width:220px; }
  main { max-width:1400px; margin:0 auto; padding:16px 24px 64px; display:grid; grid-template-columns:repeat(auto-fill, minmax(220px, 1fr)); gap:20px; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:14px; overflow:hidden; display:flex; flex-direction:column; }
  .media { aspect-ratio:9/16; background:#000; display:grid; place-items:center; }
  .media video, .media img { width:100%; height:100%; object-fit:cover; display:block; }
  .sound { aspect-ratio:auto; padding:24px 16px; gap:12px; }
  .sound img { height:70px; object-fit:fill; }
  .sound audio { width:100%; }
  .body { padding:12px 14px 14px; display:grid; gap:6px; }
  .name { font-weight:600; }
  .when { color:var(--muted); font-size:13px; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden; }
  .tags { display:flex; flex-wrap:wrap; gap:4px; }
  .tag { font-size:11px; color:var(--muted); border:1px solid var(--line); border-radius:6px; padding:1px 6px; }
  .wip { color:#f5b84c; border-color:#5a4520; }
  .empty { grid-column:1/-1; color:var(--muted); padding:48px 0; text-align:center; }
  details summary { cursor:pointer; color:var(--muted); font-size:12px; }
  details p { white-space:pre-wrap; font-size:12px; color:var(--muted); margin:6px 0 0; }
</style>
</head>
<body>
<header>
  <div><h1>Motion Library</h1><div class="meta">${items.length} item(s) · généré le ${new Date().toLocaleString("fr-FR")}</div></div>
  <div class="bar" id="bar"></div>
</header>
<main id="grid"></main>
<script>
const ITEMS = ${JSON.stringify(items).replace(/</g, "\\u003c")};
const LABELS = ${JSON.stringify(LABELS)};
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
let section = "all", query = "";
const bar = document.getElementById("bar");
const grid = document.getElementById("grid");
const filters = [["all", "Tout"], ...Object.entries(LABELS)];
bar.innerHTML = filters.map(([k, l]) => '<button data-k="' + k + '" aria-pressed="' + (k === "all") + '">' + l + '</button>').join("") + '<input id="q" type="search" placeholder="Chercher un motion, un tag…">';
bar.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  section = b.dataset.k;
  bar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
  render();
});
document.getElementById("q").addEventListener("input", (e) => { query = e.target.value.toLowerCase(); render(); });
const io = new IntersectionObserver((entries) => entries.forEach((en) => {
  const v = en.target; if (en.isIntersecting) { v.play().catch(() => {}); } else { v.pause(); }
}), { threshold: 0.2 });
function media(i) {
  if (i.section === "sounds") {
    return '<div class="media sound">' + (i.waveform ? '<img src="' + esc(i.waveform) + '" alt="">' : "") + '<audio controls preload="none" src="' + esc(i.audio) + '"></audio></div>';
  }
  if (i.preview) return '<div class="media"><video muted loop playsinline preload="none" poster="' + esc(i.poster || "") + '" src="' + esc(i.preview) + '"></video></div>';
  if (i.poster) return '<div class="media"><img src="' + esc(i.poster) + '" alt=""></div>';
  return '<div class="media"><span class="meta">Pas encore d\\'aperçu</span></div>';
}
function render() {
  const list = ITEMS.filter((i) => (section === "all" || i.section === section) &&
    (!query || [i.name, i.slug, i.whenToUse, ...(i.tags || [])].join(" ").toLowerCase().includes(query)));
  grid.innerHTML = list.length ? list.map((i) =>
    '<article class="card">' + media(i) + '<div class="body"><div class="name">' + esc(i.name) + '</div>' +
    '<div class="tags"><span class="tag">' + esc(LABELS[i.section]) + '</span>' + (i.status !== "validated" ? '<span class="tag wip">' + esc(i.status) + '</span>' : "") +
    (i.tags || []).map((t) => '<span class="tag">' + esc(t) + '</span>').join("") + '</div>' +
    '<div class="when">' + esc(i.whenToUse) + '</div>' +
    (i.notes ? '<details><summary>Notes</summary><p>' + esc(i.notes) + '</p></details>' : "") +
    '</div></article>').join("") :
    '<div class="empty">' + (ITEMS.length ? "Aucun résultat." : "Ta librairie est vide pour l'instant. Elle se remplit à chaque motion que tu valides pendant tes montages.") + '</div>';
  grid.querySelectorAll("video").forEach((v) => io.observe(v));
}
render();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(LIB, "gallery.html"), gallery);

console.log(`\n✓ ${items.length} items (${SECTIONS.map((s) => `${counts[s]} ${s}`).join(", ")})`);
console.log("  library/index.md · library/index.json · library/gallery.html");
