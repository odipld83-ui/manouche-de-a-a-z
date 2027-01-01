# Manouche de A à Z

Installation locale : `npm ci`, puis `npm run dev`. Tests : `npm test` ; compilation : `npm run build`.

Le dictionnaire propose des formes transposables, des positions voisines et une écoute synthétisée. Les zones grisées représentent les cases voisines ; les cercles portent les degrés, détaillés avec leurs notes dans la légende. Les accords avec une basse corde 5 ou 6 affichent uniquement les cordes à jouer.

Les données de leçon ne contiennent pas de positions ni de doigtés : dans chaque leçon, le manche est un outil d'exploration, pas une solution attribuée à la leçon. Les exemples musicaux du dictionnaire sont indépendants du fichier `data/lessons.json`, qui reste inchangé.

L'analyseur accepte par exemple `Am6 | Dm6 | E7 | Am6`, `Dm7 | G7 | Cmaj7` et `Bm7b5 | E7 | Am6`. Séparer les accords par des espaces ou des barres ; les accords renversés avec basse après une barre oblique ne sont pas encore pris en charge. La tonalité, les fonctions et les couleurs proposées sont des hypothèses à confronter à la mélodie et à l'oreille ; une gamme commune n'est pas nécessairement adaptée à chaque accord.

La page « Métronome et pompe » joue des sons synthétiques : séparer les mesures par `|` et indiquer 1, 2 ou 4 accords par mesure. Choisir la boucle, la transposition, le tempo, la lecture lente et les breaks. Les réglages de boucle ou de break modifiés pendant la lecture demandent de la relancer ; la transposition et le tempo restent modifiables en lecture. Augmenter le métronome de 5 bpm seulement quand c'est propre.

L'accordeur demande l'accès au micro uniquement après activation ; il fonctionne en HTTPS ou sur localhost. Jouer une corde à la fois ; le mode cordes sélectionne la corde standard la plus proche. Arrêter le micro ou quitter la page libère l'accès.

Le songbook reprend les titres des leçons de répertoire ; les grilles complètes et les titres modernes absents des données ne sont pas inventés. Les listes sont conservées sur l'appareil. La séance du jour privilégie la révision due la plus ancienne. Dans chaque leçon, « Imprimer la fiche » utilise l'impression ou l'export PDF du navigateur ; le schéma reste masqué tant que l'essai à l'oreille n'a pas été déclaré.
