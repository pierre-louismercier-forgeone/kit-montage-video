---
name: brief-de-motion
description: "Écrit le brief de motion d'un reel sans visage, \"de telle à telle seconde, on affiche ça\", à partir du script et de l'analyse de la source, avec les règles de lisibilité et de rythme qui font un reel qui tient. À utiliser quand la personne dit \"fais le storyboard\", \"fais le brief de motion\", \"écris les scènes\", ou avant de produire la vidéo avec son moteur de reels."
---

# Brief de motion (le storyboard seconde par seconde)

Le brief est le plan que suit le moteur de reels. Il dit, pour chaque tranche de temps, **ce qu'on voit**, **quel mot de la voix le déclenche**, et **dans quel état est l'image à chaque raccord**. Un bon brief rend la production mécanique.

## Entrées
`script.txt`, `ANALYSE.md` (grammaire visuelle de la source) et `CLAUDE.md` (couleurs, typographie, nom du moteur de reels de la personne). Si le script n'a pas de minutage mot par mot, estime-le (2,5 mots par seconde) et dis-le : il sera recalé sur la vraie voix ensuite.

## Les 11 règles de la motion (à appliquer dans chaque brief)
1. **Une idée par image.** Si une scène dit deux choses, on la coupe en deux.
2. **Un changement franc toutes les 1 à 2 secondes** (recadrage, texte qui se recompose, objet qui entre, aplat de couleur). Une image tenue plus de 1,5 s bouge au moins un peu. Exception : l'affiche finale.
3. **Chaque idée reste lisible au moins une seconde.** Rien n'apparaît 0,3 s.
4. **Hook plein dès la première image** (t = 0), compréhensible sans le son.
5. **Texte à lire : 48 px minimum** (1080 x 1920), 3 à 8 mots par scène, mots-clés en couleur plutôt qu'en police différente. Une seule famille de police.
6. **Zones sûres** : rien d'important dans les 220 px du haut, les 420 px du bas (boutons Instagram) et les 72 px de chaque côté.
7. **Jamais d'image vide** : le sujet (texte, objet ou chiffre) occupe au moins 45 % de la hauteur utile.
8. **L'espace est du design** : 3 à 5 grands aplats de couleur par vidéo de 60 s (sur la donnée choc, la révélation, le CTA), jamais deux de suite de la même couleur.
9. **La caméra ne dort pas** : dérive lente continue, un recadrage franc sur un mot-clé.
10. **Transitions motivées** : chaque coupe part de quelque chose (un mot, un objet), 0,3 à 0,5 s. Pas de fondu enchaîné comme transition principale.
11. **Chiffres en images** : un "1 sur 3" = trois pictogrammes dont un allumé, pas un graphique d'analyste.
Interdits : néon, particules, emojis, tremblements, rebonds exagérés, visages ou @ inventés, faux écrans présentés comme les résultats de la personne.

## Étapes
1. Découpe le script en **scènes** : une scène = 1 à 3 phrases, 4 à 12 secondes.
2. Pour chaque scène, écris des **plans** de 1 à 2 secondes : fenêtre en secondes, ce qu'on voit, mot déclencheur (le mot dit qui fait apparaître l'élément). Démarre l'animation 0,2 s avant le mot.
3. Fais le **tableau des raccords** : l'état exact de l'image à chaque frontière de scène (texte, couleur de fond, position).
4. Place les **aplats** de couleur à l'avance pour qu'ils alternent.
5. Dernière scène : affiche CTA tenue 2 secondes minimum, avec le mot-clé en très grand et la phrase "sous cette vidéo". Pendant la phrase pont, la dernière image reste, puis une transition ramène exactement à l'image de t = 0.
6. Musique : un morceau libre de droits, volume bas et baissé sous la voix ; un temps fort (drop) calé sur la révélation si possible.
6 bis. **Bruitages.** Si `CLAUDE.md` indique une banque de bruitages, place un souffle à chaque changement de scène et un petit clic à l'apparition d'un chiffre, jamais agressifs. Sinon, propose en une ligne d'en choisir une.
7. Écris `reels/[NOM-DU-REEL]/BRIEF.md` et montre-le avant de produire.

## Format de sortie (BRIEF.md)
```
# Reel [NOM] · 1080x1920 · [durée] s · "[titre]" → commenter [MOT-CLÉ]
## Règles (rappel)
## Script dit (une ligne par phrase : s01, s02…)
## Storyboard
| Scène | Fenêtre (s) | Phrases | Ce qu'on voit (plan par plan, mot déclencheur) |
## Raccords
| À | État exact de l'image |
## Aplats de couleur : [t → couleur]
## Musique
## Avant rendu : planches lues en entier, voix réécoutée (surtout le CTA)
```

## Garde-fous
- Ne décris jamais un élément du moteur qui n'existe pas : si le moteur de la personne n'a pas ce type de scène, propose l'équivalent le plus proche et dis-le.
- Pas de logo détaillé d'une marque tierce, pas de visage humain.
- Le brief couvre toute la durée du script, de 0:00 à la dernière phrase, sans trou.

## Exemple court
| Scène | Fenêtre | Phrases | Ce qu'on voit |
|---|---|---|---|
| 1 hook | 0 - 3,2 | s01 | Fond noir, "ARRÊTE" plein cadre (mot s01.1), puis "DE PAYER TROIS OUTILS" en orange mot par mot ; recadrage à 2,0 s |
| 2 | 3,2 - 7,0 | s02 | Trois cartes d'outils qui tombent, la troisième se barre au mot "cher" |
