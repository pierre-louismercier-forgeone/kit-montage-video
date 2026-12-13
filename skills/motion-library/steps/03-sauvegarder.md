# 03 - Sauvegarder un motion

Déclencheur : l'utilisateur valide un motion (« on garde », « parfait », « validé ») ou demande d'ajouter / mettre à jour une fiche.

## Ajouter un item

1. **Section et slug.** `templates`, `assets`, `subtitles` ou `sounds`. Slug en anglais, kebab-case, descriptif (`head-popout-card`, `apple-pop-subs`). C'est le nom du dossier. Demander seulement si c'est ambigu.

2. **Rendre le composant réutilisable.** Le motion doit être un composant exporté (`export const HeadPopout = …`) dans son propre fichier, avec ses réglages en props plutôt qu'en dur. Si le code est noyé dans la compo d'un épisode, l'extraire d'abord (par exemple vers `src/library/<NomDuComposant>.tsx`) et faire pointer l'épisode dessus.

3. **Écrire la fiche** `library/<section>/<slug>/index.md` à partir de `resources/fiche-template.md`.
   - `whenToUse` est le champ le plus important : à quoi ça ressemble, quand l'utiliser, ce qui le rend particulier. 2 à 4 phrases concrètes. C'est ce que tu liras au prochain montage pour choisir.
   - Quoter les tags du type `"9:16"` (sinon YAML les lit comme un nombre).
   - Son : copier le wav validé dans le dossier de l'item (`sound.wav`), pas de compo de démo.

4. **Compo d'aperçu** (templates, assets, subtitles) : ajouter dans `src/library-demos/Demos.tsx` un composant de démo qui joue le vrai composant avec des props d'exemple, sur fond sombre neutre (`#111`). L'enregistrer dans `src/library-demos/Root.tsx` :

```tsx
<Composition id="Demo-HeadPopoutCard" component={DemoHeadPopoutCard}
  durationInFrames={150} fps={30} width={1080} height={1920} />
```

   Pour un template : extrait de la vraie compo via `<Sequence from={-N}>`, 3 à 6 s.

5. **Build** :

```bash
node .claude/skills/motion-library/scripts/build-library.mjs
```

   Il rend `preview.mp4` et `poster.jpg`, valide la fiche et régénère `index.md`, `index.json` et `gallery.html`. S'il signale une erreur de fiche, corriger et relancer.

6. **Confirmer** en une phrase : l'item est dans la librairie, il apparaît dans `library/gallery.html` (recharger la page).

## Mettre à jour un item

Éditer la fiche (statut, notes, props), toucher la compo de démo si le motion a changé, relancer le build : il re-rend les aperçus plus vieux que le code. `--force` pour tout re-rendre.

Statuts : `validated`, `wip` (en cours, pas encore à réutiliser tel quel), `deprecated` (remplacé, garder la fiche pour l'historique).

## Vérifier la synchro

```bash
node .claude/skills/motion-library/scripts/build-library.mjs --check
```

Détecte les composants supprimés ou renommés, les aperçus plus vieux que le code, l'index périmé, et les compos `Demo-*` sans fiche (un motion validé jamais ajouté). Si ça dérive : lancer le build.
