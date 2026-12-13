# Bibliothèque de prompts : reels sans visage

Colle chaque prompt tel quel dans l'onglet Code de l'app Claude, dans le dossier du projet. Remplace seulement ce qui est entre [CROCHETS MAJUSCULES]. Claude te dit quand accepter ses demandes d'autorisation.

## 1. Trouver des sources
```
/trouver-une-source Voici mes comptes de référence : [LISTE DE 5 À 10 COMPTES, sans @, séparés par des virgules]. Voici les reels qui m'ont l'air d'avoir explosé, avec leurs vues : [COLLE LES LIENS ET LES VUES]. Voici les vues de 8 reels normaux de chaque compte : [COLLE LES CHIFFRES, OU DES CAPTURES D'ÉCRAN]. Calcule la médiane, le multiple, applique les filtres, classe en COPIE ou ADAPTATION et recommande une source.
```
Remplace : la liste de comptes, les liens et vues, les chiffres des reels normaux.

## 2. Analyser la source choisie
```
/analyser-une-source Je choisis le reel [LIEN OU NUMÉRO DU TABLEAU]. Le fichier vidéo est dans reels/[NOM-DU-REEL]/source/ (ou : voici le transcript et les captures). Écris ANALYSE.md avec la carte des temps, le hook, les 3 hypothèses de réussite, la grammaire visuelle et ce qu'on ne reprend pas. Dis-moi ce que tu n'as pas pu vérifier.
```

## 3. Écrire le script (copie ou adaptation)
```
/ecrire-le-script Mode : [COPIE ou ADAPTATION]. Mon sujet : [MON SUJET]. Mon client idéal : [MON CLIENT]. Ma ressource : [MA RESSOURCE]. Mon mot-clé : [MOT-CLÉ]. Montre-moi d'abord le tableau phrase d'origine / phrase adaptée, avec le nombre de mots et la durée estimée, puis attends mon accord pour écrire script.txt. Propose 2 phrases pont de boucle.
```

## 4. Écrire une variante de mon meilleur reel
```
/ecrire-le-script Mode : VARIANTE. Mon reel modèle (celui qui a le mieux marché) : [COLLE SON SCRIPT ET SES VUES]. Garde le hook et la structure à l'identique, change seulement le sujet pour : [NOUVEAU SUJET, jamais traité]. Écris en tête : "Je teste : le sujet". Même tableau, même contrôle que d'habitude.
```

## 5. Trois hooks pour un concept qui marche
```
/ecrire-le-script Pour le script reels/[NOM-DU-REEL]/script.txt, propose 3 hooks de 3 familles différentes (un interdit, un chiffre, une question piège). Le corps reste identique. Pour chaque hook, indique aussi ce qui change dans la première image.
```

## 6. Écrire le brief de motion
```
/brief-de-motion Écris reels/[NOM-DU-REEL]/BRIEF.md à partir de script.txt et ANALYSE.md. Mon fond est [COULEUR], mon accent [COULEUR], ma police [POLICE]. Applique les 11 règles de la motion, place les aplats de couleur à l'avance, fais le tableau des raccords. Montre-le moi avant la suite.
```

## 7. Contrôler avant de publier
```
/controle-qualite-reel Contrôle reels/[NOM-DU-REEL]/ : script, voix, planches (lis-les toutes), appel à commenter, ressource promise, légende, fichier final. Corrige ce qui peut l'être, refais un deuxième tour, et donne-moi un verdict clair.
```

## 8. La légende
```
Lis reels/[NOM-DU-REEL]/script.txt. Écris la légende : une accroche d'une phrase qui prolonge le hook, la ligne "Écris [MOT-CLÉ] en commentaire et je t'envoie [RESSOURCE].", la ligne "Enregistre ce post pour [LE REFAIRE / LE RETROUVER].", puis 8 à 10 hashtags en [LANGUE]. Donne 3 variantes d'accroche, le reste identique. Aucun chiffre inventé, aucun prix, pas de tiret cadratin. Enregistre dans reels/[NOM-DU-REEL]/LEGENDE.txt.
```

## 9. Fabriquer la ressource promise
```
Mon reel promet : "Écris [MOT-CLÉ] en commentaire et je t'envoie [RESSOURCE]". Sujet : [SUJET]. Client : [CLIENT]. Fabrique la ressource complète, utilisable telle quelle : étapes numérotées avec ce qu'on doit voir à l'écran, ou prompts complets avec [CROCHETS] à remplacer, ou fichiers prêts. Rien d'inventé : aucune adresse ou fonctionnalité dont tu n'es pas sûr. Termine par des cases à cocher. Écris-la dans ressources/[MOT-CLÉ]-[SUJET].md.
```

## 10. Bilan 24 heures après publication
```
Voici les chiffres de mon reel [NOM-DU-REEL] 24 heures après publication : vues [VUES], enregistrements [ENREGISTREMENTS], partages [PARTAGES], commentaires du mot-clé [COMMENTAIRES]. Compare à mes reels précédents : [COLLE LES CHIFFRES]. Dis-moi ce que ça suggère (hook, sujet ou promesse), avec prudence : ne conclus pas sur une seule vidéo. Propose le prochain test, avec une seule variable qui change.
```

## En cas de blocage
- "Tu as sauté des planches : relis p03 à p05, une par une."
- "Coupe le script à 30 secondes en gardant le hook."
- "Cette phrase est forcée : propose une version qui sonne comme moi, ou écarte la source."
