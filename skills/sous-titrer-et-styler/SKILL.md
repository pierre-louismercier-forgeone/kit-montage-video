---
name: sous-titrer-et-styler
description: "Ajoute les sous-titres et le style (police, couleurs, taille, position, mots mis en évidence, zoom, musique, niveau sonore) à une vidéo déjà dérushée, en suivant un des styles du dossier styles/ ou le style de la personne (mon-style.md). À utiliser quand la personne dit « sous-titre ma vidéo », « mets le style [NOM] », « change la police », « mets les mots clés en jaune », « ajoute de la musique »."
---

# Sous-titrer et styler

Tu pars d'une vidéo dérushée (`sortie/[NOM]-derushe.mp4`) et d'un style. Tu ajoutes tout ce qui fait le rendu, puis tu itères avec la personne, **un seul réglage à la fois**.

## Entrées
- La vidéo dérushée et sa transcription mot à mot avec les temps (celle de la vidéo FINALE, pas du rush).
- Le style : un fichier de `styles/` ou `styles/mon-style.md`. Si la personne n'en a pas choisi, propose les 5 styles en une ligne chacun et recommande « Punch dynamique » par défaut. Montre un exemple sur 6 secondes avant de tout appliquer.
- `CLAUDE.md` pour les couleurs et la police de sa marque.

## Étapes
1. **Choisis le style** et lis-le en entier. Annonce en 3 lignes ce que tu vas faire.
2. **Groupes de mots.** Découpe la transcription en groupes selon le style (par exemple 1 à 4 mots, 0,5 à 1,2 s chacun). Coupe sur le sens : un mot qui porte seul tient son propre groupe. Marque les mots clés (chiffres, mots d'émotion, noms d'outils) pour la couleur ou la graisse.
3. **Fabrique les sous-titres** dans un fichier de sous-titres stylés (format ASS) : police, taille, couleur, contour, ombre, position, mot clé en couleur. Utilise une police libre de droits (par exemple Montserrat ou Inter, depuis [Google Fonts](https://fonts.google.com)) ou une police déjà présente sur l'ordinateur : demande l'accord avant de télécharger, et dis où elle est rangée. Si le texte sort en carrés ou en police par défaut, c'est que la police n'est pas trouvée : corrige avant d'aller plus loin.
4. **Zoom et cadrage.** Applique les mouvements du style : zoom lent continu, ou petits zooms sur les mots forts. Valeurs usuelles : dérive lente de 100 à 106 % sur un plan ; punch-in de 100 à 110 % en 0,25 s sur un mot fort, puis retour doux. Garde le visage centré et ne coupe jamais le haut de la tête.
5. **Son.** Musique libre de droits (la personne la fournit, ou elle te donne le lien de la bibliothèque qu'elle utilise ; vérifie la licence avec elle). Niveau de la musique : 15 à 20 dB sous la voix, plus bas sur les phrases importantes. Voix normalisée pour un volume final proche de -14 LUFS. Ajoute des bruitages seulement si le style en prévoit.
6. **Incruste et rends** : sous-titres, zoom, musique, en une passe depuis la vidéo dérushée. Sortie `sortie/[NOM]-[STYLE].mp4`, 1080 x 1920, 30 images/s, H.264 + AAC.
7. **Contrôle** : extrais 8 images (hook, milieu, fin, un gros titre, un mot clé). Regarde-les. Vérifie : texte entier et lisible, 2 lignes maximum, rien sur le visage, mots synchronisés avec la voix (compare 3 mots), zones sûres (lance le skill `zones-sures`).
8. **Itère.** Montre le résultat et demande ce que la personne veut changer : police, couleur, taille, position, rythme, zoom, musique. Une modification à la fois, tu la fais, tu montres 3 images, tu demandes la suivante. Garde la liste des réglages validés dans `projets/[NOM]/reglages.md`.
9. **Fige.** Quand elle est contente, propose : « Je range ces réglages dans ton style, et je crée ton skill pour que la prochaine vidéo prenne 5 minutes ? » Si oui, lance `creer-mon-style`.

## Format de sortie
Le MP4 final, et 5 lignes : style appliqué, police et couleurs, nombre de groupes de sous-titres, réglages sonores, ce qui reste à valider.

## Garde-fous
- Ne corrige jamais le texte parlé sans le dire : si la transcription contient une erreur (nom propre, mot technique), demande la bonne écriture à la personne avant de graver.
- Pas de faux chiffre, pas de logo ou marque tierce ajoutés sans demande.
- Pas d'effet que le style interdit. Pas de bruitage « agressif » : 2 à 4 sons doux par minute au maximum.
- Un seul rendu à la fois. Les rendus intermédiaires peuvent être faits à basse qualité, le dernier en pleine qualité.
