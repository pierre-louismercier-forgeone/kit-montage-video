# 01 - Setup

Objectif : un projet Remotion prêt, une librairie vide qui se construit toute seule ensuite.

## 1. Vérifier les prérequis

- **Projet Remotion** : `package.json` contient `remotion` et `@remotion/cli`. Sinon, proposer d'en créer un (`npx create-video@latest`, template « Blank ») et s'y placer.
- **Point d'entrée Remotion** : repérer le fichier qui appelle `registerRoot` (souvent `src/index.ts`) et le `Root.tsx` qu'il enregistre.
- **ffmpeg** : `ffmpeg -version`. Sinon : `brew install ffmpeg` (Mac), `winget install ffmpeg` (Windows), `sudo apt install ffmpeg` (Linux).
- **Node 18+** : `node -v`.
- **Clé OpenAI** (obligatoire pour la transcription) : vérifier `OPENAI_API_KEY` dans `.env` à la racine. Si elle manque, demander à l'utilisateur de la créer sur https://platform.openai.com/api-keys et de la coller lui-même dans `.env` (`OPENAI_API_KEY=sk-...`). Ne jamais la recopier dans le chat ni dans un autre fichier. Vérifier que `.env` est dans `.gitignore`.
  - Alternative gratuite et locale : whisper-cpp (voir `steps/02-montage.md`, section « Transcription locale »). La proposer seulement si l'utilisateur refuse l'API.

## 2. Installer la dépendance du build et régler la qualité

```bash
npm i -D yaml
```

Dans `remotion.config.ts`, remplacer `Config.setVideoImageFormat("jpeg")` par `Config.setVideoImageFormat("png")` (l'ajouter s'il n'y est pas). Sinon Studio et les renders sans flag passent les frames en JPEG qualité 80, ce qui plafonne la qualité.

## 3. Créer la structure

```
library/templates/  library/assets/  library/subtitles/  library/sounds/
src/library-demos/Demos.tsx
src/library-demos/Root.tsx
```

`src/library-demos/Root.tsx` :

```tsx
import React from "react";

// Une compo par item de la librairie : id="Demo-<Slug>", 1080x1920, 30 fps, 3 à 6 s.
// Ajouter `import { Composition } from "remotion";` à la première sauvegarde.
export const LibraryDemos: React.FC = () => <></>;
```

`src/library-demos/Demos.tsx` : vide au départ (`export {};`). Les compos de démo y seront ajoutées à chaque sauvegarde.

Puis monter `<LibraryDemos />` dans le `Root.tsx` principal du projet (à côté des compositions existantes, dans le fragment retourné). Sans ça, le build ne peut rendre aucun aperçu.

Si la librairie doit vivre ailleurs que `src/index.ts`, créer `library/config.json` : `{ "remotionEntry": "src/index.tsx" }`.

## 4. Injecter les règles dans CLAUDE.md

Copier le bloc de `resources/claude-md-rules.md` (marqueurs inclus) à la fin du `CLAUDE.md` du projet. Créer le fichier s'il n'existe pas. Si le bloc est déjà là (marqueur `motion-library:start`), le remplacer au lieu de le dupliquer.

## 5. Premier build

```bash
node .claude/skills/motion-library/scripts/build-library.mjs
```

Il doit sortir `✓ 0 items` et créer `library/index.md`, `library/index.json`, `library/gallery.html`.

## 6. Expliquer à l'utilisateur

En 3 phrases, dans sa langue : la librairie est vide et c'est normal, elle se remplit à chaque motion qu'il valide pendant ses montages, et il peut la voir à tout moment en ouvrant `library/gallery.html` dans son navigateur. Puis lui proposer de lancer son premier montage : il suffit de donner le chemin d'un dérush.
