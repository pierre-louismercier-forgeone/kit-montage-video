---
name: Head Popout Card
slug: head-popout-card
category: asset
tags: [layout, "9:16", talking-head]
whenToUse: >
  À quoi ça ressemble et quand l'utiliser, en 2 à 4 phrases concrètes.
  Exemple : carte talking head collée en bas de l'écran, la tête du sujet
  dépasse du cadre, le motion occupe tout le haut. Pour les réels où on
  explique un outil en montrant des visuels au-dessus de soi.
sourceFile: src/library/HeadPopout.tsx
exportName: HeadPopout
demoComposition: Demo-HeadPopoutCard
props: { video: "chemin du talking head dans public/", cardHeight: 0.55 }
posterFrame: 45
dateValidated: 2026-01-01
status: validated
---

## Notes

- Réglages qui comptent, pièges rencontrés, ce qui a été essayé et rejeté.
- Origine : épisode ou vidéo d'inspiration.

<!--
Champs requis : name, slug (= nom du dossier), category, tags, whenToUse, status.
category : template (dossier templates/) | asset (assets/) | subtitle (subtitles/) | sound (sounds/).
status : validated | wip | deprecated.
Templates, assets, subtitles : + sourceFile, exportName, demoComposition, props.
Templates : + compositionId (la vraie compo), durée et résolution dans les notes.
Sons : + audioFile (défaut sound.wav), pas de demoComposition.
posterFrame : frame de l'aperçu fixe (défaut 45).
-->
