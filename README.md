# Manouche de A à Z

Installation locale : `npm ci`, puis `npm run dev`. Tests : `npm test` ; compilation : `npm run build`.

Le dictionnaire propose des formes transposables, des positions voisines et une écoute synthétisée. Les zones grisées représentent les cases voisines ; les cercles portent les degrés, détaillés avec leurs notes dans la légende. Les accords avec une basse corde 5 ou 6 affichent uniquement les cordes à jouer.

Les données de leçon ne contiennent pas de positions ni de doigtés : dans chaque leçon, le manche est un outil d'exploration, pas une solution attribuée à la leçon. Les exemples musicaux du dictionnaire sont indépendants du fichier `data/lessons.json`, qui reste inchangé.

L'analyseur accepte par exemple `Am6 | Dm6 | E7 | Am6`, `Dm7 | G7 | Cmaj7` et `Bm7b5 | E7 | Am6`. Séparer les accords par des espaces ou des barres ; les accords renversés avec basse après une barre oblique ne sont pas encore pris en charge. La tonalité, les fonctions et les couleurs proposées sont des hypothèses à confronter à la mélodie et à l'oreille ; une gamme commune n'est pas nécessairement adaptée à chaque accord.
