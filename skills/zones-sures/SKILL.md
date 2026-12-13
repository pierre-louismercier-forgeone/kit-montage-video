---
name: zones-sures
description: "Contrôle et corrige le placement des sous-titres, titres et éléments dans les zones sûres d'Instagram (reels, fil, grille du profil) pour que rien d'important ne soit caché par l'interface. À utiliser avant tout export final, ou quand la personne dit « mes sous-titres sont coupés », « vérifie les zones sûres », « c'est bien placé pour Instagram ? »."
---

# Zones sûres Instagram

L'application recouvre une partie de l'image : barre du haut, boutons à droite, légende en bas. Ce skill vérifie sur de **vraies images extraites de la vidéo** (pas de calcul de tête) que rien d'important n'est caché.

## Les zones (cadre 1080 x 1920)
| Zone | Pixels | Pourquoi |
|---|---|---|
| Haut interdit | y de 0 à 270 | barre du téléphone, titre « Reels », caméra |
| Marges latérales | x < 65 et x > 1015 | bords rognés selon les écrans |
| Colonne de droite | x > 853 quand y > 1150 | j'aime, commenter, partager, vignette du son |
| Bas interdit | y > 1550 | nom du compte, légende, son |
Zone sûre : x de 65 à 1015, y de 270 à 1550, et x jusqu'à 853 seulement sous y = 1150. Pour une publicité, le bas interdit remonte à y = 1248.

Deux recadrages qu'on oublie :
- **Le fil** montre les reels en 4:5 : 285 px coupés en haut et en bas. Le hook (les 3 premières secondes) doit se lire entre y 285 et y 1635.
- **La grille du profil** est en 3:4 : 240 px coupés en haut et en bas. L'image de couverture doit se lire entre y 240 et y 1680.

## Étapes
1. **Extrais** 8 à 12 images de la vidéo : une sur le hook, une par changement de style (sous-titres normaux, gros titres, inserts), une sur la fin.
2. **Fabrique le calque des zones** : une image 1080 x 1920 avec les zones interdites en rouge semi-transparent (ffmpeg sait dessiner des rectangles). Pose-le sur chaque image extraite.
3. **Regarde chaque image** (ouvre-la, ne devine pas) : un texte, un visage, un chiffre ou un bouton est-il sous une zone rouge ? Note le numéro d'image et ce qui est touché.
4. **Corrige** dans l'ordre : déplace les sous-titres (position verticale, largeur maximale), réduis la taille d'un gros titre, remonte un insert. Le visage reste libre : aucun texte dessus.
5. **Règle de placement par défaut** pour un sous-titre centré sur une vidéo face caméra : bloc entre y 900 et y 1150, 2 lignes maximum, largeur 950 px maximum. Si le visage occupe cette zone, place-le entre y 1150 et y 1500 en le gardant à gauche de x = 853.
6. **Recommence** l'extraction après correction, regarde de nouveau, et donne le verdict.

## Format de sortie
Tableau : image | temps | élément touché | zone | correction faite. Puis « Zones sûres : OK » ou la liste de ce qui reste. Montre 3 images avec le calque pour que la personne voie par elle-même.

## Garde-fous
- Une carte ou un fond peuvent déborder des zones ; jamais un texte porteur de sens.
- Les chiffres d'interface changent parfois : si la personne voit une différence sur son téléphone, elle t'envoie une capture et tu ajustes.
- Ne déplace rien d'autre que ce qui est nécessaire.
