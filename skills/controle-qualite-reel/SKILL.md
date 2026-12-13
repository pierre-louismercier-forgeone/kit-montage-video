---
name: controle-qualite-reel
description: "Contrôle un reel sans visage avant publication : script, voix, lisibilité des planches, appel à commenter, légende, ressource promise, durée. À utiliser quand la personne dit \"contrôle ma vidéo\", \"c'est prêt à publier ?\", \"vérifie avant que je poste\". Corrige ce qui peut l'être et rend un verdict clair."
---

# Contrôle qualité avant publication

On ne peut pas tout écouter ni tout regarder en continu : on mesure et on lit les planches. Ce skill est une checklist exécutée **dans l'ordre**, avec corrections.

## Étapes
1. **Script.** Lu à voix haute, chaque phrase est comprise par un inconnu ? Durée 30 à 80 s (90 max) ? Hook = celui du modèle (mots changés listés) ? Même nombre de temps ? Aucun faux chiffre, aucune marque tierce, aucun @ réel ?
2. **Voix.** Si la voix est synthétique, fais retranscrire la voix générée et compare au script : toute phrase mal comprise est regénérée. Attention aux mots ambigus ("commente" entendu "commande" : dire "commenter" à l'infinitif). Nombres écrits en lettres. Aucun blanc de plus d'une demi-seconde.
3. **Image.** Génère ou demande les planches (une image toutes les 0,5 à 1 s). **Regarde TOUTES les planches**, une par une, et note pour chacune : lisible sans le son ? texte entier (rien de coupé) ? dans la zone sûre ? plan vide ? Corrige, puis refais un deuxième tour. Hook plein à t = 0.
4. **Appel à commenter.** Le mot-clé est dit par la voix, écrit à l'écran en grand et écrit dans la légende, orthographié pareil partout. Aucun prix, aucun tarif.
5. **Ressource promise.** Le fichier ou la page existe et est complet ? Ouvre-le. Si non : on le fabrique avant de publier. Une promesse non tenue coûte plus qu'une vidéo ratée.
6. **Légende.** Accroche d'une phrase qui prolonge le hook, ligne de l'appel à commenter, une ligne "Enregistre ce post pour…", 8 à 10 hashtags utiles. Pas de tiret cadratin. Aucun faux chiffre.
7. **Fichier final.** 1080 x 1920, vertical, durée dans la fourchette, son à un niveau régulier (cible -14 LUFS si l'outil sait le mesurer), pas de coupure sèche au début. Si `CLAUDE.md` prévoit des bruitages, vérifie qu'ils sont présents et jamais agressifs.
8. **Verdict.**

## Format de sortie
| Contrôle | Résultat (OK / corrigé / à refaire) | Détail |
|---|---|---|
| Script | | |
| Voix | | |
| Planches (n lues sur n) | | |
| Appel à commenter | | |
| Ressource promise | | |
| Légende | | |
| Fichier final | | |
Verdict : "Prêt à publier" ou "À corriger : …", puis la liste des corrections faites.

## Garde-fous
- Ne dis jamais "OK" pour une planche que tu n'as pas ouverte.
- Si tu ne peux pas écouter, dis-le : tu as comparé la transcription, pas jugé l'émotion. Demande à la personne de réécouter 20 secondes (le hook et le CTA) au casque puis au téléphone.
- Une correction à la fois, puis on relance le contrôle de ce point.
- Si un contrôle échoue, tu corriges et tu refais, sans redemander la permission pour chaque détail.

## Pour suivre les résultats (24 heures après publication)
Vues, enregistrements, partages, commentaires du mot-clé. Si moins de 1,5 % des vues commentent le mot, agrandis le mot dans la dernière scène et rends la promesse plus concrète.
