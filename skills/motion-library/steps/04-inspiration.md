# 04 - S'inspirer d'une vidéo de référence

Entrée : une vidéo dont l'utilisateur aime le motion (téléchargée en local), et éventuellement son propre dérush à monter dans ce style.

Règle : on reprend le **langage** du motion (layouts, timings, mécaniques d'animation, synchro avec la voix), jamais ses visuels. Tout est refait dans la DA de l'utilisateur, avec ses logos et ses éléments. C'est ce qui rend le résultat publiable.

## 1. Voir la vidéo

Claude ne peut pas regarder une vidéo : il lit des images. Extraire des grilles de frames :

```bash
bash .claude/skills/motion-library/scripts/extract-frames.sh "<reference.mp4>" 2
```

- 1 à 2 fps pour la structure d'ensemble (quels plans, combien de temps).
- 6 à 8 fps sur un passage précis pour comprendre une transition (cut franc ou morph, easing, ordre d'apparition). Le script accepte `--from` et `--to` en secondes pour zoomer sur un passage.

Lire chaque grille (`frames/grid-*.jpg`). Chaque case porte son timecode dans l'ordre de lecture, de gauche à droite puis de haut en bas.

## 2. Décrire le motion plan par plan

Tableau court : timecode, layout, ce qui bouge et comment (direction, durée, easing), sur quel mot de la voix ça tombe, couleurs et typo. Le montrer à l'utilisateur et faire valider ce qu'il veut garder.

## 3. Chercher dans la librairie d'abord

Lire `library/index.md` : beaucoup de mécaniques existent peut-être déjà (un layout, une card, un style de sous-titres). Réutiliser, adapter par props, ne créer que ce qui manque.

## 4. Recréer

Suivre `steps/02-montage.md` à partir de l'étape 3, avec le tableau comme brief.

## 5. Sauvegarder

Chaque nouvelle mécanique validée devient un item (`steps/03-sauvegarder.md`). Dans les notes de la fiche, citer la référence d'origine (« inspiré de la vidéo X ») pour retrouver la source plus tard.
