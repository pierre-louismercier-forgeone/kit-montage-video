---
name: analyser-une-source
description: "Lit un reel source seconde par seconde (voix transcrite, textes à l'écran, rythme, procédé du hook) et écrit une carte des temps que le script et le motion reprendront. À utiliser quand la personne a choisi une source et dit \"analyse ce reel\", \"décortique cette vidéo\", \"pourquoi ça a marché ?\". Produit ANALYSE.md et la carte des temps."
---

# Analyser une source

Tu ne résumes pas la vidéo. Tu la découpes en **temps** (des moments qui ont chacun un rôle) pour pouvoir la refaire à l'identique dans sa mécanique, avec un autre sujet ou d'autres mots.

## Entrées possibles (de la meilleure à la plus simple)
1. Le fichier vidéo dans le dossier du projet (la personne l'a enregistré). Si ton environnement sait extraire des images et transcrire la voix, fais-le après avoir **expliqué ce que tu vas faire et demandé l'accord** ; sinon passe à l'entrée 2.
2. Le transcript collé + 6 à 10 captures d'écran réparties dans la vidéo (début, milieu, fin).
3. Le transcript seul : tu feras une analyse du texte et tu diras clairement que le rythme visuel n'est pas mesuré.

Demande ce qu'il manque, une seule fois, avec des mots simples.

## Étapes
1. **Fiche d'identité** : lien, compte, vues, multiple (si connus), durée, nombre de mots dits, débit (mots par seconde).
2. **La carte des temps** (tableau) : découpe en 6 à 14 temps. Pour chacun : numéro, rôle, durée, procédé, phrase d'origine.
   - Rôles possibles : hook, relance (nouveau hook), déclic, preuve, démonstration, retournement, étape 1/2/3, résumé, pré-CTA, CTA.
   - Procédés possibles : interdit ("n'utilise plus jamais…"), promesse chiffrée, question piège, comparaison avant/après, liste, démonstration en direct, confession, ordre direct.
3. **Le hook** : cite-le mot pour mot, dis ce qu'on voit à l'écran dans la première seconde et si on le comprend **sans le son**. Note la formule générique (ex. "Franchement, ça n'a aucun sens : [SUJET] peut [ACTION]") : c'est elle qu'on réutilisera.
4. **Pourquoi ça marche** : 3 hypothèses maximum, chacune appuyée sur quelque chose de visible (le hook plein dès l'image 0, un changement toutes les 1,5 s, la chute, la preuve montrée et non dite). Pas d'impressions : un fait observable par hypothèse.
5. **Grammaire visuelle** : fond et couleurs, typographie (taille relative), éléments qui reviennent, sous-titres, type de transitions, durée moyenne d'un plan.
6. **Ce qu'on ne reprend pas** : marques, @ de comptes, noms de personnes, chiffres de la source (soit on les dit à la troisième personne, soit on les retire), visuels protégés.
7. **Décision** : réplicable sans visage ? Mode COPIE ou ADAPTATION ? Durée cible (30 à 80 secondes ; 90 maximum).
8. Écris le tout dans `reels/[NOM-DU-REEL]/ANALYSE.md` (crée le dossier si besoin).

## Format de sortie (ANALYSE.md)
```
# Analyse : [TITRE]
Source : @[compte] · [vues] vues · x[multiple] · [durée] s · [mots] mots
## Le hook
## La carte des temps
| # | Rôle | Durée | Procédé | Phrase d'origine |
## Pourquoi ça marche (3 hypothèses, avec indice visible)
## Grammaire visuelle
## Ce qu'on ne reprend pas
## Décision (mode, durée cible)
```

## Garde-fous
- Ne décris que ce que tu as réellement vu ou lu. Si tu n'as pas pu ouvrir la vidéo, écris "non vérifié" plutôt que d'inventer un plan.
- Aucune phrase de la source n'est destinée à être republiée telle quelle : l'analyse sert à comprendre la mécanique.
- S'il y a un visage à l'écran dans plus de 20 % de la vidéo, propose d'écarter la source.

## Exemple court
| # | Rôle | Durée | Procédé | Phrase d'origine |
|---|---|---|---|---|
| 1 | hook | 0-3 s | interdit + promesse | "Arrête de payer trois outils pour faire ce que fait celui-ci." |
| 2 | relance | 3-6 s | question piège | "Tu sais ce qu'il fait en plus ?" |
| 3 | étape 1 | 6-14 s | démonstration | "Premier réglage : …" |
