# Manouche de A à Z

Installation locale : `npm ci`, puis `npm run dev`. Tests : `npm test` ; compilation : `npm run build`.

## Installer sur Android

L'application doit d'abord être publiée sur une adresse HTTPS : l'artefact de compilation seul ne fournit pas d'adresse publique. Ouvre cette adresse dans Brave, puis utilise le menu du navigateur et choisis « Installer l'application » ou « Ajouter à l'écran d'accueil » selon la version. Lance-la une première fois en ligne pour enregistrer son cache ; ensuite, l'interface et les données fonctionnent hors ligne, mais les vidéos YouTube exigent le réseau. L'accordeur demande l'autorisation du micro à l'utilisation.

Sur GitHub Pages, l’URL du dépôt de projet est `https://odipld83-ui.github.io/manouche-de-a-a-z/`. Le workflow `.github/workflows/pages.yml` compile avec la base `/manouche-de-a-a-z/` et publie `dist` à chaque push sur `main`.

Pour sauvegarder ou transférer tes données, ouvre « Sauvegarder ma progression » : l'export JSON contient la progression et les listes. L'import remplace celles de l'appareil après confirmation. Conserve une copie personnelle : vider les données du navigateur peut supprimer le stockage local.

## Mettre à jour les leçons

Remplace `data/lessons.json` par le fichier de données vérifié, sans inventer de liens ; garde les tableaux `modules` et `lessons` et les champs obligatoires des leçons (`id`, `module`, `order`, `title`, ainsi que l'URL de chaque vidéo présente). Lance `npm run validate`, `npm test` puis `npm run build`, et republie le contenu de `dist` sur le même hébergement HTTPS. Les données sont incluses dans le build et son cache ; reconnecte l'appareil pour recevoir la mise à jour. Exporte ta progression avant toute mise à jour importante.

## Liens externes dans Brave

Sur Android, choisis Brave comme navigateur par défaut : **Réglages → Applications → Applications par défaut → Application de navigation → Brave**. Cela permet aux liens ordinaires de s'ouvrir dans Brave, y compris depuis la PWA selon les réglages du téléphone. L'application vise aussi le paquet Brave par intention Android, avec repli vers le lien normal ; une page web ne peut pas forcer un navigateur ni garantir le résultat sur tous les appareils. Les vidéos intégrées restent dans l'application.

Le dictionnaire propose des formes transposables, des positions voisines et une écoute synthétisée. Les zones grisées représentent les cases voisines ; les cercles portent les degrés, détaillés avec leurs notes dans la légende. Les accords avec une basse corde 5 ou 6 affichent uniquement les cordes à jouer.

Les données de leçon ne contiennent pas de positions ni de doigtés : dans chaque leçon, le manche est un outil d'exploration, pas une solution attribuée à la leçon. Les exemples musicaux du dictionnaire sont indépendants du fichier `data/lessons.json`, qui reste inchangé.

L'analyseur accepte par exemple `Am6 | Dm6 | E7 | Am6`, `Dm7 | G7 | Cmaj7` et `Bm7b5 | E7 | Am6`. Séparer les accords par des espaces ou des barres ; les accords renversés avec basse après une barre oblique ne sont pas encore pris en charge. La tonalité, les fonctions et les couleurs proposées sont des hypothèses à confronter à la mélodie et à l'oreille ; une gamme commune n'est pas nécessairement adaptée à chaque accord.

La page « Métronome et pompe » joue des sons synthétiques : séparer les mesures par `|` et indiquer 1, 2 ou 4 accords par mesure. Choisir la boucle, la transposition, le tempo, la lecture lente et les breaks. Les réglages de boucle ou de break modifiés pendant la lecture demandent de la relancer ; la transposition et le tempo restent modifiables en lecture. Augmenter le métronome de 5 bpm seulement quand c'est propre.

L'accordeur demande l'accès au micro uniquement après activation ; il fonctionne en HTTPS ou sur localhost. Jouer une corde à la fois ; le mode cordes sélectionne la corde standard la plus proche. Arrêter le micro ou quitter la page libère l'accès.

Le songbook reprend les titres des leçons de répertoire ; les grilles complètes et les titres modernes absents des données ne sont pas inventés. Les listes sont conservées sur l'appareil. La séance du jour privilégie la révision due la plus ancienne. Dans chaque leçon, « Imprimer la fiche » utilise l'impression ou l'export PDF du navigateur ; le schéma reste masqué tant que l'essai à l'oreille n'a pas été déclaré.

## État des critères d'acceptation

| Critère | État |
| --- | --- |
| 9 modules, 48 leçons et 9 révisions complets | **Partiel** : les 57 sont ordonnés ; certains objectifs et tempos sont absents, les révisions n'ont pas de vidéo principale, et les schémas ne sont pas des solutions spécifiques. |
| Provenance des URL | **Partiel** : les liens de vidéos utilisés viennent des données et les tests vérifient leurs identifiants ; aucun script ne prouve exhaustivement la provenance de toutes les URL possibles. |
| Oreille d'abord, solution après essai, moment jeu | **Partiel** : schéma et vidéo de l'étape correspondante sont verrouillés avant l'essai déclaré ; l'objectif précède l'oreille et la validation suit le jeu. L'écoute utilise une vidéo. |
| Dictionnaire transposable et audio | **Partiel** : formes du catalogue transposables dans les 12 tonalités, SVG et audio synthétique ; le catalogue et les connexions ne couvrent pas toutes les formes possibles. |
| Analyse des trois grilles | **Partiel** : grilles demandées testées, fonctions et notes cibles affichées ; tonalité et suggestions restent des hypothèses et seuls certains types d'accords sont acceptés. |
| Métronome et pompe sur téléphone | **Partiel** : commandes, boucles, lenteur et breaks testés en navigateur ; pas de validation sur un téléphone physique. |
| Accordeur six cordes et refus du micro | **Partiel** : six cordes synthétiques et refus testés ; précision avec une guitare et un micro réels non vérifiée. |
| Songbook et analyse des grilles | **Partiel** : les données ne fournissent pas de grilles complètes ni de titres pour les artistes modernes ; l'analyse est désactivée sans grille. |
| Liens externes dans Brave | **Partiel** : utilitaire central et repli testés en simulation ; ouverture effective à vérifier sur Android, sans garantie possible depuis une page web. |
| Séance de 10, 20 et 45 minutes | **OK** : durées testées, priorité à la révision due la plus ancienne et progression utilisée pour choisir la suite. |
| PWA, hors ligne et sauvegarde | **Partiel** : cache et import/export testés en navigateur hors ligne ; installation et persistance après fermeture à confirmer sur téléphone réel. |
| CI et artefact | **À confirmer sur la PR** : la configuration installe, teste, compile et publie `manouche-build`. |
| Mobile, lisibilité et cibles | **Partiel** : pages et 57 leçons vérifiées en navigateur à 320–360 px ; contraste et ergonomie restent à vérifier sur téléphone réel. |
