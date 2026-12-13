---
name: edit_raw_2
description: Monte une vidéo face caméra dans le style « Edit RAW 2 » : un seul plan sans coupe, sous titres Instrument Serif blancs en minuscules posés sur la ligne des yeux de part et d'autre du visage, qui s'allument mot par mot sur place, grille d'ouverture 2 x 2, vignette ronde et étalonnage chaud. À utiliser quand la personne dit « Edit RAW 2 », « edit raw », « monte ça en Edit RAW 2 », ou dépose une vidéo face caméra en demandant ce rendu.
---

# Edit RAW 2

Règles du style : `styles/06_edit_raw_2.md`. Lis le avant le premier montage de la session, avec `CLAUDE.md`.

## Étapes

1. Ne touche jamais l'original. Si la vidéo est dans Téléchargements, demande l'accord avant de la copier dans `entrees/`.
2. Si la vidéo a des silences ou des ratés, passe d'abord `/derusher`. Le style veut un plan continu : coupe le moins possible.
3. Lance `python3 outils/edit_raw_2/edit_raw_2.py entrees/NOM.mp4`. Options utiles : `--format paysage` (16:9, vertical par défaut), `--fisheye`, `--musique CHEMIN` (aucune par défaut ; prends le morceau indiqué dans `CLAUDE.md` s'il y en a un), `--musique-gain` (défaut −16).
   Sortie : `projets/NOM/sortie/NOM_edit_raw_2_vertical.mp4`, trois images `controle_1.png` à `controle_3.png`, `reglages.md`, et `travail/cartes.txt`.
4. Si l'outil affiche « ATTENTION : visage trop grand », dis le : il faut reculer la caméra au prochain tournage (visage à 25 % de la largeur).
5. Ouvre et regarde les trois images de contrôle avant de dire quoi que ce soit. Vérifie : texte sur la ligne des yeux, jamais sur le visage ni sur les lunettes, mot clé à droite, aucune faute de transcription.
6. Corrections de texte ou de découpage : édite `travail/cartes.txt` (une carte par ligne, gauche, barre verticale, droite ; rangées séparées par une barre oblique, même nombre de mots que la transcription), puis relance avec `--cartes projets/NOM/travail/cartes.txt`.
7. Passe `/zones-sures` et `/verifier-le-montage`.

## À savoir
- Police propre au style (Instrument Serif, fournie dans `outils/edit_raw_2/polices`, licence libre OFL).
- La lumière chaude et le fisheye se font au tournage. Rappelle le si la vidéo est plate.
- La détection du visage passe par `outils/edit_raw_2/visage.swift` (Vision de macOS, rien à installer). Cet outil marche donc sur Mac uniquement.
