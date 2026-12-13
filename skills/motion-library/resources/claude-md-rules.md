<!-- motion-library:start -->
## Motion Library

Les motions validés vivent dans `library/` (une fiche `index.md` par item = source de vérité, aperçu dans `library/gallery.html`). Skill : `motion-library`.

1. **Lire avant de créer.** Avant tout montage ou motion, lire `library/index.md` et proposer les items qui collent au brief. Réutiliser ou adapter par props avant d'écrire un nouveau motion.
2. **Capture.** Dès que je valide un motion, un template, un style de sous-titres ou un son (« on garde », « parfait », « validé », « c'est bon »), proposer de l'ajouter à la librairie. Ne jamais clore une session où un motion a été validé sans l'avoir ajouté ou sans un « non » explicite. Un motion validé hors librairie = travail perdu.
3. **Synchro.** Après toute modification d'un composant référencé par une fiche (`sourceFile`), lancer `node .claude/skills/motion-library/scripts/build-library.mjs --check`. S'il signale une dérive, lancer le build et mettre la fiche à jour si le comportement ou les props ont changé.
4. **Sous-titres.** Quand je demande des sous-titres, me demander quel style de `library/subtitles/` utiliser, ou si j'en veux un nouveau.
5. **Qualité de livraison.**
   - La piste voix de la compo vient du rush d'origine (`public/<episode>/voice.wav`), jamais du fichier 16 kHz mono extrait pour la transcription.
   - Render : `--color-space=bt709 --image-format=png --crf=10`, puis remux bt709 + faststart (voir le skill).
   - Sous-titres : ~0,15 s d'avance sur le début du mot, entrée en 6 frames max.
<!-- motion-library:end -->
