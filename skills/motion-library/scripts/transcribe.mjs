#!/usr/bin/env node
// Prépare un épisode à partir d'un dérush :
//   1. public/<episode>/voice.wav  : la voix pleine qualité, piste de rendu de la compo
//   2. public/<episode>/talk.mp4   : proxy vidéo muet (1080p max), si le dérush est une vidéo
//   3. public/<episode>/words.json : transcript Whisper (API OpenAI) avec un timestamp par mot
//
// Usage : node transcribe.mjs <dérush> --episode <slug> [--lang fr|en|auto]
// Clé : OPENAI_API_KEY dans l'environnement ou dans .env à la racine du projet.

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? fallback : args[i + 1];
};
const input = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
const episode = flag("episode");
const lang = flag("lang", "fr");

if (!input || !episode) {
  console.error("Usage : node transcribe.mjs <dérush> --episode <slug> [--lang fr|en|auto]");
  process.exit(1);
}
if (!fs.existsSync(input)) {
  console.error(`Fichier introuvable : ${input}`);
  process.exit(1);
}

function loadKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  const envPath = path.join(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    const line = fs
      .readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .find((l) => l.trim().startsWith("OPENAI_API_KEY="));
    if (line) return line.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "");
  }
  return null;
}

const key = loadKey();
if (!key) {
  console.error("OPENAI_API_KEY manquante : ajoute-la dans .env à la racine du projet (OPENAI_API_KEY=sk-...).");
  process.exit(1);
}

const ffmpeg = (a) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...a], { stdio: "inherit" });

const outDir = path.join(process.cwd(), "public", episode);
fs.mkdirSync(outDir, { recursive: true });

// Piste de rendu : on garde fréquence et canaux de la source, aucun -ac / -ar.
const voice = path.join(outDir, "voice.wav");
ffmpeg(["-i", input, "-vn", "-c:a", "pcm_s16le", voice]);
console.log(`✓ voix pleine qualité  ${path.relative(process.cwd(), voice)}`);

// Proxy vidéo : un rush 4K ralentit énormément le render, le proxy 1080p suffit pour un réel.
const hasVideo = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_type", "-of", "csv=p=0", input])
  .toString()
  .includes("video");
if (hasVideo) {
  const talk = path.join(outDir, "talk.mp4");
  ffmpeg(["-i", input, "-an", "-vf", "scale='min(1920,iw)':'min(1920,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2", "-c:v", "libx264", "-crf", "18", "-preset", "fast", "-pix_fmt", "yuv420p", talk]);
  console.log(`✓ proxy vidéo  ${path.relative(process.cwd(), talk)}`);
}

// Copie légère pour l'API (limite 25 Mo) : mono 32 kbps, ~1h40 max.
const tmp = path.join(os.tmpdir(), `${episode}-whisper.mp3`);
ffmpeg(["-i", input, "-vn", "-ac", "1", "-ar", "16000", "-b:a", "32k", tmp]);
const size = fs.statSync(tmp).size;
if (size > 24 * 1024 * 1024) {
  console.error(`Audio trop long pour l'API (${(size / 1048576).toFixed(1)} Mo > 24 Mo) : découpe le dérush.`);
  process.exit(1);
}

async function transcribe() {
  const form = new FormData();
  form.append("file", new Blob([fs.readFileSync(tmp)], { type: "audio/mpeg" }), path.basename(tmp));
  form.append("model", "whisper-1");
  form.append("response_format", "verbose_json");
  form.append("timestamp_granularities[]", "word");
  form.append("timestamp_granularities[]", "segment");
  if (lang !== "auto") form.append("language", lang);

  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
    });
    if (res.ok) return res.json();
    const body = await res.text();
    if (res.status === 429 || res.status >= 500) {
      const wait = 2 ** attempt * 1000;
      console.warn(`API ${res.status}, nouvel essai dans ${wait / 1000}s…`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    throw new Error(`API ${res.status} : ${body}`);
  }
  throw new Error("API indisponible après 4 essais");
}

console.log("… transcription Whisper");
const json = await transcribe();
fs.rmSync(tmp, { force: true });

const ms = (t) => Math.round(t * 1000) / 1000;

// En français, l'API découpe les élisions sans apostrophe (« n arrête », « c est ») :
// on recolle « n » + « arrête » en « n'arrête » pour que les sous-titres restent lisibles.
const ELISION = /^(l|d|j|m|n|s|t|c|qu|jusqu|lorsqu|puisqu|quoiqu)$/i;
function mergeElisions(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const next = words[i + 1];
    if (next && ELISION.test(w.word)) {
      out.push({ word: `${w.word}'${next.word}`, start: w.start, end: next.end });
      i++;
    } else {
      out.push(w);
    }
  }
  return out;
}

const rawWords = (json.words ?? []).map((w) => ({ word: w.word, start: ms(w.start), end: ms(w.end) }));
const out = {
  language: json.language,
  duration: json.duration,
  text: json.text,
  words: (json.language ?? lang).startsWith("fr") ? mergeElisions(rawWords) : rawWords,
  segments: (json.segments ?? []).map((s) => ({ start: ms(s.start), end: ms(s.end), text: s.text.trim() })),
};
const wordsPath = path.join(outDir, "words.json");
fs.writeFileSync(wordsPath, JSON.stringify(out, null, 2));
console.log(`✓ transcript  ${path.relative(process.cwd(), wordsPath)}  (${out.words.length} mots, ${Math.round(out.duration ?? 0)} s)`);
