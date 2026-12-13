---
name: derusher
description: "Dérushe une vidéo face caméra : retire les silences, les répétitions, les faux départs et les prises ratées en gardant toujours la dernière bonne prise, puis sort une vidéo verticale (short) propre, sans sous-titres. À utiliser quand la personne dit « dérushe cette vidéo », « coupe les silences et les répétitions », « monte ma vidéo », « prépare un short à partir de ce rush ». Méthode par blocs de parole : chaque bloc est transcrit seul, car une transcription d'une phrase entière efface les répétitions."
---

# Dérusher une vidéo face caméra

Tu fais le « montage invisible » : la personne parle, se reprend, fait des pauses ; tu ne gardes que la meilleure version de chaque phrase, sans rien couper de ce qui doit rester. Résultat visé : 80 à 90 % d'un bon montage en une passe, que la personne peaufine ensuite.

## Le principe qui change tout
**Un outil de transcription qui lit une phrase entière LISSE les répétitions** : il écrit ce que la personne voulait dire, fusionne « à une étape… à une étape… à une étape bouchée » en une seule fois, et donne aux mots des temps faux. Relire la transcription complète ne suffit donc pas. **La parade : découper la voix en blocs de parole (les morceaux séparés par un silence) et transcrire CHAQUE bloc isolément.** Sur un bloc court, l'outil entend ce qui est vraiment dit, répétitions comprises.

## Avant de commencer
- La personne est débutante et travaille dans l'app Claude (onglet Code). Explique chaque étape en une phrase, dis ce qu'elle va voir, ne lui demande jamais d'ouvrir un terminal : c'est toi qui exécutes, elle accepte les demandes d'autorisation.
- Lis `CLAUDE.md` (format voulu, dossier de travail, style par défaut).
- **Ne modifie jamais l'original.** Travaille sur une copie dans le dossier du projet (`projets/[NOM]/`), l'original reste intact.
- **Vérifie les outils** : un outil de traitement vidéo (ffmpeg, avec ffprobe) et un outil de transcription locale (par exemple whisper.cpp ou un équivalent). S'il en manque un, dis lequel, à quoi il sert, d'où il vient, et demande l'accord avant d'installer. Si la personne préfère ne rien installer, elle peut te donner une transcription avec les temps de chaque mot (exportée d'un autre outil) : dans ce cas, dis clairement que la détection des répétitions sera moins fiable.

## Étapes
1. **Ranger et sonder.** Si la vidéo est dans Téléchargements, demande l'accord puis déplace-la dans le dossier du projet. Donne : durée, résolution, orientation, images par seconde. Extrais la voix en mono 16 kHz dans `travail/voix16k.wav`. Génère une planche d'images (une toutes les 6 secondes) pour voir le cadre et savoir où se trouve le visage (utile pour le recadrage vertical).
2. **Trouver la prise utile.** Détecte les silences (seuil autour de -38 dB, durée minimale 0,45 s). Un long silence en tête (la personne règle sa caméra, tape au clavier) se coupe d'office : confirme qu'il n'y a pas de parole en mesurant le niveau maximal. Dis à la personne où commence et où finit la prise utile.
3. **Découper en blocs de parole.** Un bloc = un morceau entre deux silences (énergie mesurée au pas de 10 ms, seuil autour de -40 dB). Transcris chaque bloc séparément. Tu obtiens une liste : `[début-fin] texte`.
4. **Lire la liste bloc par bloc** et chercher, entre blocs voisins :
   - une phrase ou un groupe de mots redit ;
   - un mot répété ;
   - un mot coupé puis repris (« ultra expé… expérimenté ») ;
   - un faux départ ;
   - une prise refaite (la personne redit la phrase mieux) : **on garde TOUJOURS la dernière, la bonne**, sauf si elle contient une erreur de fait que la précédente n'avait pas ;
   - les phrases adressées à la caméra qui ne font pas partie du contenu (« attends, je recommence », « c'est bon ? »).
   Attention : l'outil de transcription invente des mots sur les blocs de moins de 0,2 s (« Merci », « Sous-titrage… ») : ce sont des respirations. En cas de doute, retranscris le bloc avec ses voisins. Garde les répétitions volontaires (« jamais, jamais »).
5. **Propose la liste des coupes avant de couper.** Tableau : n° | début-fin | ce qui est retiré | raison | ce qui est gardé juste après. Montre-le et attends « go ». Si la personne ne répond que par « ok », continue.
6. **Affiner chaque frontière au centième** quand une coupe tombe au milieu d'un bloc : profil de niveau sonore pour trouver le vrai creux entre deux mots, puis retranscris les sous-morceaux pour savoir quel mot est où. Garde au moins 60 ms avant l'attaque du mot conservé.
7. **Calculer les morceaux gardés.** Règles : 0,10 s de marge avant chaque bloc gardé, 0,16 s après, sans jamais déborder dans une coupe ; **une pause n'est raccourcie que si elle dépasse 0,35 s** (sinon on crée des sauts d'image inutiles), et on laisse une respiration de 0,14 à 0,24 s (plus longue après un point). Si un morceau gardé dure moins de 0,3 s, fusionne-le avec son voisin.
8. **Rendre en UNE passe depuis l'original** (jamais couper une vidéo déjà coupée : la qualité baisse à chaque encodage). Découpe en temps absolus, concatène, ajoute un fondu audio de 12 à 15 ms à chaque raccord (pas de clic). Sortie : 1080 x 1920, 30 images/s, H.264, son AAC, `faststart`. Vérifie : nombre d'images / images par seconde = durée audio = somme des morceaux.
   - Source horizontale : propose 2 options avec une image d'exemple pour chacune : (a) recadrage vertical centré sur le visage (zoom), (b) vidéo en entier au centre sur fond flou. Fais choisir.
9. **Contrôle final bloc par bloc, sur la voix de la vidéo dérushée** : extrais sa voix, redécoupe en blocs **fins (pause minimale 0,12 s, pas 0,45 s)**, retranscris chaque bloc. Une fois les blancs retirés, un découpage à 0,45 s rend UN seul bloc de toute la vidéo et l'outil lisse les reprises (DJI 0015, 26/11 : 5 reprises cachées dans des blocs longs, vues seulement au découpage fin). Aucune répétition entre blocs voisins = validé. Si tu as le skill `verifier-le-montage`, lance-le.
10. **Rapport honnête** : durée avant / après, nombre de coupes par type, ce que tu ne peux pas garantir (un bégaiement très court d'une syllabe, le naturel d'un raccord très serré : tu n'écoutes pas). Donne à la personne la liste des 5 raccords les plus serrés à écouter, avec le temps exact dans la vidéo finale.

## Format de sortie
- `projets/[NOM]/sortie/[NOM]-derushe.mp4` (sans sous-titres).
- `projets/[NOM]/travail/coupes.md` (le tableau des coupes), `blocs.txt` (la liste des blocs).
- Un message de 8 lignes maximum : durée avant / après, nombre de coupes, 5 raccords à écouter, prochaine étape (« On passe aux sous-titres et au style ? »).

## Garde-fous
- Ne coupe jamais de contenu utile pour gagner du temps ; en cas de doute, garde.
- Ne dis jamais « aucune répétition » sans avoir fait le contrôle de l'étape 9.
- Ne transcris jamais une phrase entière pour chercher les répétitions.
- Ne supprime ni ne remplace l'original. Aucun envoi de la vidéo hors de l'ordinateur sans l'accord de la personne.
- Si l'outil de transcription est absent et que la personne refuse l'installation, dis ce que tu peux faire (couper les silences au seul signal sonore) et ce que tu ne peux pas (repérer les répétitions).

## Exemple court
Brut : 1 min 54. Prise utile : 32 s → 1 min 54 (32 s de silence en tête, clavier). Blocs : « [48,2-50,9] Il faut savoir que cette intelligence » puis « [51,3-54,0] Il faut savoir que cette intelligence artificielle est entraînée » : la première prise est ratée, on retire 48,2-51,3 et on garde la seconde. Résultat : 1 min 04, 11 coupes (5 silences, 4 répétitions, 2 faux départs), 4 raccords à écouter.
