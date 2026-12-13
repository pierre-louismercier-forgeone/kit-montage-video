# Kit de montage vidéo avec Claude

Ce dossier te donne toute la chaîne de montage : dérusher une vidéo face caméra, la sous titrer, la placer dans les zones sûres, figer ton style, et la méthode complète pour des reels sans visage. Tu ne tapes aucune commande : tu parles à Claude, il fait le travail.

## Ce qu'il te faut
- L'app Claude (onglet Code) ou Claude Code, sur Mac de préférence (l'outil Edit RAW 2 ne marche que sur Mac).
- Claude installera avec ton accord : ffmpeg (traitement vidéo) et un outil de transcription locale (whisper.cpp). Node.js est utile pour la librairie de motions.

## Installation (3 minutes)
1. Crée un dossier vide pour ton atelier, par exemple « Atelier montage » sur ton bureau.
2. Copie tout le contenu de ce kit dedans.
3. Ouvre ce dossier dans Claude et écris : « Lis LISEZ-MOI.md et installe le kit. »

## Pour Claude : installation (à faire quand on te demande d'installer le kit)
1. Lis ce fichier en entier, puis `CLAUDE.md`.
2. Explique en deux phrases ce que tu vas ranger, puis demande l'accord.
3. Déplace chaque dossier de `skills/` dans `.claude/skills/` du projet (crée le s'il n'existe pas). Garde `CLAUDE.md` à la racine.
4. Crée les dossiers `entrees/`, `projets/`, `reels/`, `ressources/`, `musique/` et `library/`.
5. Vérifie ffmpeg et l'outil de transcription. S'il en manque un, dis lequel, à quoi il sert, et demande l'accord avant de l'installer.
6. Remplis les [CHAMPS] de `CLAUDE.md` en posant UNE question à la fois : activité, public, langue, durée, puis la DA (style de départ, police, couleur d'accent, fonds, musique, interdits, appel à l'action). Pour le style, montre les 6 fichiers de `styles/` en une phrase chacun et propose celui qui colle le mieux. Si la personne hésite, propose 2 options et choisis avec elle.
7. Dis lui de taper `/` pour voir les skills ; s'ils n'apparaissent pas, propose d'ouvrir une nouvelle conversation dans le même dossier.
8. Termine en proposant : « Dépose ta première vidéo dans entrees/ et dis moi “dérushe la”. »

## Ensuite
- Face caméra : dépose une vidéo, dis « dérushe la », puis « sous titre la ».
- Après 3 ou 4 vidéos dont tu es content : « crée mon style ». Claude fige tes réglages et tout le reste suivra ta DA.
- Sans visage : « trouve moi une source à refaire ».

## Outils complémentaires (gratuits, à installer depuis leur source si tu veux aller plus loin)
- HyperFrames : vidéos en HTML (motion design, explications animées). Demande à Claude « installe les skills HyperFrames ».
