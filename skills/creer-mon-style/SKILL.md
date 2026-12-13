---
name: creer-mon-style
description: "Crée le style de montage de la personne et son skill personnel « monter-a-mon-style ». Deux voies : (A) à partir d'une vidéo de référence qu'elle aime (on mesure les durées, couleurs, tailles, rythme), (B) à partir des réglages qu'elle vient de valider en itérant sur sa propre vidéo. À utiliser quand elle dit « crée mon style », « fais-moi un skill avec ces réglages », « je veux le même montage que cette vidéo », « mémorise mon montage »."
---

# Créer mon style

Un style = des **valeurs mesurables** (pas « moderne et dynamique », mais « groupes de 3 mots, 0,7 s, police X en 78 px, mot clé #FFD935 »). On ne s'inspire pas, on mesure.

## Voie A : depuis une vidéo de référence
1. **Récupère la référence** : un fichier vidéo que la personne a sur son ordinateur (ou une série de captures d'écran). Tu ne publies jamais cette vidéo et tu ne copies pas ses images ni ses textes : tu relèves seulement une manière de monter (rythme, tailles, couleurs).
2. **Planche générale** : une image toutes les 0,5 s, en grille. Repère les « mondes » (face caméra, inserts, cartes), les changements, la position des sous-titres.
3. **Mesures image par image** sur les moments clés (en prenant la cadence native de la vidéo) :
   - durée d'un groupe de sous-titres (en images, puis en secondes) et nombre de mots ;
   - police (famille la plus proche, graisse, majuscules ou non), taille relative à la hauteur de l'image, position verticale ;
   - couleurs : moyenne d'une petite zone, jamais un pixel (texte, mot clé, fond, contour) ;
   - zoom : de combien, sur quelle durée, continu ou à coups ;
   - coupes : durée moyenne d'un plan ;
   - musique : présente en continu ? niveau par rapport à la voix (estimé par mesure du son) ; bruitages oui ou non.
4. **Diagnostic en 5 lignes** : en quoi cette référence diffère d'un montage par défaut (une seule courbe d'animation ? tout apparaît en même temps ? fond immobile ?).
5. Passe à « Écrire le style ».

## Voie B : depuis les réglages validés
Lis `projets/[NOM]/reglages.md` et regarde 6 images de la dernière vidéo validée. Relève les valeurs exactes (police, tailles, couleurs en code hexadécimal, positions en pixels, durées des groupes, zoom, niveaux sonores). Passe à « Écrire le style ».

## Écrire le style
1. Crée `styles/mon-style.md` sur le modèle des styles fournis : Nom, Pour quoi faire, Format, Rythme, Sous-titres, Mots clés, Cadrage et zoom, Couleurs, Son, Inserts, Interdits, Checklist de 10 points. Chaque valeur est un nombre ou un code, jamais un adjectif seul.
2. **Zones sûres** : vérifie que tout est dans les zones (skill `zones-sures`).
3. **Prouve sur un contenu réel** : applique le style à une vidéo de la personne. Fais une **planche de comparaison** de 4 à 6 paires (référence ou réglage d'origine à gauche, rendu à droite) aux mêmes moments. Elle juge sur cette planche, pas sur ta description.
4. **Crée le skill personnel.** Écris `.claude/skills/monter-a-mon-style/SKILL.md` : front matter (`name: monter-a-mon-style`, description qui dit quand l'utiliser), puis les étapes : dérusher (`derusher`), vérifier (`verifier-le-montage`), sous-titrer avec `styles/mon-style.md` (`sous-titrer-et-styler`), zones sûres (`zones-sures`), export. Ce skill appelle le style au lieu de recopier ses valeurs, pour que modifier le style modifie tous les futurs montages.
5. Dis comment l'utiliser : « Tape / puis monter-a-mon-style, et donne-moi le nom du fichier vidéo. »

## Format de sortie
`styles/mon-style.md`, `.claude/skills/monter-a-mon-style/SKILL.md`, la planche de comparaison, et 4 lignes : ce qui est mesuré, ce qui est estimé, ce qui reste à régler.

## Garde-fous
- Si une valeur n'a pas pu être mesurée, écris « estimé » à côté.
- Ne copie pas la géométrie d'une référence sans la passer au filtre des zones sûres : une référence peut avoir ses sous-titres dans la zone cachée par l'interface.
- Vérifie les droits : musique, police, images utilisées.
- Ne remplace jamais un style fourni : crée un nouveau fichier.
