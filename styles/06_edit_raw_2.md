# Style 06 : Edit RAW 2

**Pour quoi faire** : un face caméra brut, intime, qui fait passer une idée forte sans aucun effet. Un seul plan, des sous titres en serif qui encadrent le visage et s'allument mot par mot. Idéal pour le personal brand, une conviction, un retournement.

**Outil** : `python3 outils/edit_raw_2/edit_raw_2.py entrees/NOM.mp4` (vertical 1080 x 1920 par défaut, `--format paysage` pour le 16:9 de l'original). Skill : `/edit_raw_2`.

## Tournage (là où se fait 80 % du rendu)
- Un seul plan, sans coupe, sans zoom. On parle d'une traite, débit posé (environ 2,4 mots par seconde).
- Objectif ultra grand angle ou fisheye, caméra basse à hauteur de poitrine, légèrement en contre plongée, sujet centré à environ 60 cm.
- Visage à environ 25 % de la largeur de l'image en vertical (15 % en paysage). Plus gros, les colonnes de texte n'ont plus de place : l'outil le signale.
- Yeux vers 38 à 42 % de la hauteur.
- Lumière : un ruban LED rouge orangé qui lave le mur et le plafond derrière, le reste de la pièce sombre. T shirt clair pour détacher le buste.
- Les mains peuvent venir vers l'objectif : le grand angle les grossit et donne de la profondeur.

## Rythme
- Zéro coupe, zéro zoom, zéro insert. Le seul mouvement à l'écran, ce sont les mots et les mains.
- Une carte de sous titres de 3 à 7 mots (5 visé), qui dure de 0,9 à 3,3 s.

## Sous titres
- Police : Instrument Serif Regular (dans `outils/edit_raw_2/polices/`). Une exception assumée au Poppins des face caméra : ce style a sa propre police.
- Taille : 4,26 % de la largeur de l'image (46 px en 1080 de large). Blanc pur, sans contour, sans ombre.
- Tout en minuscules, sans ponctuation, sauf le point d'interrogation final. Les sigles restent en capitales (SEO, GEO, IA). Aucun tiret : les mots composés s'écrivent avec une espace.
- Position : sur la ligne des yeux, ligne de base 0,68 taille sous les yeux. Deux colonnes de part et d'autre du visage : la gauche alignée à droite, la droite alignée à gauche, écart de 1,79 fois la largeur du visage, centré sur le milieu de l'image quand le visage y est.
- Lecture à travers le visage : gauche puis droite. La colonne droite porte le mot clé. La gauche finit volontiers sur un mot outil (« de », « le », « un », « je ») pour laisser la phrase en suspens.
- Carte d'ouverture : grille de deux rangées lues en ligne (« i am | so so / incredibly | rich »).

## Animation
- Chaque mot apparaît d'un coup, en une image, à l'attaque du mot prononcé. Ni fondu, ni glissement, ni rebond.
- Le mot s'allume à sa place finale : la demi phrase ne bouge jamais.
- La carte entière disparaît d'un coup quand la suivante commence. Elle tient pendant les pauses. La dernière reste jusqu'à la fin.

## Image
- Vignette ronde forte (coins presque noirs), étalonnage chaud, noirs profonds, rouge saturé. Option `--fisheye` si la caméra n'a pas de grand angle.

## Son
- Voix seule, prise directe, −14 LUFS.
- L'original pose un piano doux continu. Par défaut l'outil ne pose aucune musique (ou celle indiquée dans `CLAUDE.md`, environ −16 dB sous la voix). Pour coller à l'original : un piano doux avec `--musique` et environ −10 dB avec `--musique-gain`.
- Aucun bruitage.

## Copywriting qui va avec
- Affirmation qui provoque, puis 3 à 5 preuves concrètes qui changent le sens du mot, puis retournement en question.
- Pas de CTA dans la version d'origine. Si on en met un, une seule carte finale, toujours en minuscules.

## Checklist
- [ ] Un seul plan, aucune coupe, aucun zoom
- [ ] Visage à 25 % de la largeur environ, aucune alerte de l'outil
- [ ] Texte sur la ligne des yeux, jamais sur le visage ni sur les lunettes
- [ ] Mots qui s'allument sur place, sans bouger
- [ ] Mot clé dans la colonne de droite
- [ ] Aucune majuscule ni ponctuation sauf « ? » final et sigles
- [ ] Aucun tiret dans les sous titres
- [ ] Zones sûres Instagram vérifiées (le texte est vers 40 % de la hauteur, donc dans la zone sûre)
