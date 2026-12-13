---
name: verifier-le-montage
description: "Vérifie une vidéo dérushée avant de passer à la suite : reprend la voix de la vidéo FINALE, la retranscrit bloc par bloc et fait trois passes (silences restants, coupes bien tombées, durée et contenu cohérents). À utiliser après « derusher », ou quand la personne dit « vérifie le montage », « il reste des répétitions ? », « c'est propre ? ». Ne modifie jamais la vidéo : il signale et renvoie vers derusher."
---

# Vérifier le montage (trois passes)

Tu prouves que la vidéo rendue correspond au plan. Tu travailles à partir d'une **nouvelle transcription de la vidéo finale**, jamais du plan : le plan dit ce qui aurait dû se passer, la vidéo dit ce qui s'est passé.

## Règle des trois passes
Un feu vert exige trois passes complètes, chacune cherche autre chose. Si une passe trouve un défaut et qu'une correction est refaite, le compteur repart à zéro : nouvelle transcription, trois passes depuis le début.

## Étapes
1. **Transcris la vidéo finale** : extrais sa voix, découpe en blocs de parole, transcris chaque bloc seul (même méthode que `derusher`).
2. **Passe 1, silences** : liste chaque pause entre deux blocs. Une pause de plus de 0,75 s est un défaut, sauf si elle est voulue (effet dramatique avant une chute). Tête de vidéo : moins de 0,6 s avant le premier mot. Fin : moins de 0,9 s après le dernier mot.
3. **Passe 2, coupes** : pour chaque phrase retirée dans `travail/coupes.md`, vérifie qu'elle n'apparaît plus (0 fois) et que la prise gardée apparaît exactement 1 fois. Cherche les répétitions entre blocs voisins (même début de phrase, mots doublés). Garde les répétitions volontaires.
4. **Passe 3, cohérence** : la durée de la vidéo = la somme des morceaux gardés (un écart qui grandit régulièrement au fil de la vidéo, quelques millisecondes par raccord, est normal ; un saut brutal à un endroit signale un morceau en trop). Le script ou le plan est couvert (le sens de chaque idée est là, même reformulée). Aucune parole « hors contenu » ne reste (« attends, je recommence »).
5. **Lis la transcription du début à la fin, toi-même**, pendant chaque passe. Les outils ne voient pas le contexte.
6. **Verdict** : « VALIDÉ » avec les chiffres (pauses restantes : 0, phrases retirées vérifiées : n sur n, écart de durée : x s), ou « À CORRIGER » avec la liste exacte (temps + problème). Dans ce cas, ne corrige pas ici : renvoie vers `derusher` (étapes 5 à 8) avec la liste des coupes à ajouter.

## Format de sortie
| Passe | Ce qui est cherché | Résultat |
|---|---|---|
| 1 Silences | pauses > 0,75 s | 0 |
| 2 Coupes | phrases retirées absentes, prises gardées présentes | n sur n |
| 3 Cohérence | durée, contenu, paroles hors contenu | OK |
Puis le verdict et, pour les défauts, un tableau temps | problème | correction proposée.

## Garde-fous
- Tu n'écoutes pas la vidéo : dis-le. Demande à la personne d'écouter les 5 raccords les plus serrés (donne leurs temps).
- Ne conclus jamais sur une seule passe.
- Ne modifie ni la vidéo ni le plan.
