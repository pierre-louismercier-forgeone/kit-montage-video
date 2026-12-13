# 02 - Montage

Entrée : le chemin d'un dérush (les blancs déjà coupés par l'utilisateur, c'est plus rapide à la main) + un brief, même court.

## 1. Préparer l'épisode

- Choisir un slug d'épisode court (`reel-1024`, `ep-claude-arena`…) et le confirmer.
- Transcrire :

```bash
node .claude/skills/motion-library/scripts/transcribe.mjs "<dérush>" --episode <slug> --lang fr
```

Le script écrit dans `public/<slug>/` :
- `voice.wav` : la voix **pleine qualité**, c'est elle qui va dans la compo ;
- `talk.mp4` : la vidéo du dérush en proxy muet (1080p max), c'est elle qu'on affiche (jamais le rush 4K, trop lent au render) ;
- `words.json` : chaque mot avec son début et sa fin (en secondes), + les segments. Les élisions françaises sont déjà recollées (`n'arrête`, `c'est`).

Relire `words.json` et corriger au contexte, en éditant le fichier :
- les mots mal entendus (noms d'outils, de marques, anglicismes, chiffres) ;
- les mots composés coupés en deux (`sous` + `titres` → un seul mot `sous-titres`, début du premier, fin du second).

Lister les corrections à l'utilisateur.

## 2. Découper en beats

À partir des segments, poser la structure : hook, sections, moments forts, CTA. Pour chaque beat : bornes en secondes, ce qui est dit, l'idée visuelle. Montrer ce découpage à l'utilisateur en tableau court avant de coder.

## 3. Piocher dans la librairie

- Lire `library/index.md`.
- Pour chaque beat, proposer l'item qui colle (par son `whenToUse`), ou dire qu'il faut créer un nouveau motion.
- Sous-titres : demander quel style de `library/subtitles/` utiliser, ou s'il en faut un nouveau.
- Si l'utilisateur fournit des logos ou des images, les copier dans `public/<slug>/` avec des noms courts. Pour un logo de marque, préférer le SVG officiel.

## 4. Composer dans Remotion

- Une compo par épisode : `src/<slug>/`, avec un `data.ts` qui centralise les timings (en secondes voix) et le contenu, et la compo enregistrée dans le `Root.tsx` principal.
- Importer les composants des items réutilisés depuis leur `sourceFile`. Adapter par props plutôt que copier le code.
- Caler chaque motion sur le mot exact de `words.json`.
- Vidéo : `public/<slug>/talk.mp4` via le layout de la librairie s'il existe, sinon `<OffthreadVideo src={staticFile("<slug>/talk.mp4")} muted />`.
- Voix : `<Audio src={staticFile("<slug>/voice.wav")} />`, sans `startFrom` sur un WAV.
- Un nouveau motion écrit pour l'épisode va dans son propre fichier exporté avec ses réglages en props : il sera prêt à rejoindre la librairie s'il est validé.
- Sous-titres : ~0,15 s d'avance sur le début du mot (Whisper place ses frontières un peu après l'attaque réelle), entrée en 6 frames max, sinon ils paraissent en retard.

## 5. Faire valider

- D'abord vérifier toi-même : rendre 3 à 5 images aux beats clés (`npx remotion still <entry> <CompoId> out/check-<frame>.png --frame <frame>`) et les regarder. Cadrage du visage, sous-titres qui ne masquent pas la bouche, textes qui ne se chevauchent pas, trous vides. Corriger avant de montrer.
- Puis lancer `npx remotion studio` et donner l'URL. L'utilisateur peut commenter avec un timecode (« à 16 s 20, le titre est trop haut ») ou une capture d'écran.
- Itérer par petits retours. Ne pas rendre sans son go.

## 6. Render

```bash
npx remotion render <entry> <CompoId> out/<slug>.mp4 --color-space=bt709 --image-format=png --crf=10
ffmpeg -i out/<slug>.mp4 -c copy -color_primaries bt709 -color_trc bt709 -colorspace bt709 -movflags +faststart out/<slug>-final.mp4
```

- `--color-space=bt709` : sans lui, l'image paraît plus sombre dans la plupart des lecteurs.
- `--image-format=png` : par défaut les frames passent en JPEG qualité 80, c'est ce qui plafonne la qualité, pas le CRF.

## 7. Capture

Pour chaque motion nouveau ou modifié que l'utilisateur a validé pendant le montage, proposer la sauvegarde (`steps/03-sauvegarder.md`). Une seule question groupée : « Je sauvegarde X, Y et Z dans ta librairie ? ».

Penser aussi à ce qui a été copié d'un épisode précédent sans être dans la librairie (un fond, un layout, une structure de réel entière) : c'est le signe qu'il faut en faire un asset ou un template.

## Transcription locale (alternative sans clé OpenAI)

Si l'utilisateur ne veut pas d'API payante : installer whisper-cpp (`brew install whisper-cpp` sur Mac), télécharger un modèle (`ggml-large-v3-turbo.bin` ou `ggml-small.bin` pour aller vite), puis :

```bash
ffmpeg -i "<dérush>" -ac 1 -ar 16000 /tmp/<slug>-16k.wav
whisper-cli -m <modèle> -l fr -ml 1 -sow -oj -of public/<slug>/whisper /tmp/<slug>-16k.wav
ffmpeg -i "<dérush>" -vn -c:a pcm_s16le public/<slug>/voice.wav
```

Convertir ensuite `whisper.json` au format de `words.json` (`{ words: [{ word, start, end }] }`, en secondes). Le fichier 16 kHz ne sert qu'à la transcription : ne jamais l'utiliser comme piste de rendu, le son sortirait mono et étouffé.
