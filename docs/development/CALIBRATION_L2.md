# Comparaison des distributions de charge L2

Comparaison appariée de 990 mondes par version, soit 11 familles, 3 tailles et 30 graines. V5.283 contre ca7f9b2. Les données portent sur la géologie générée. Le commit ultérieur de bilan par phase ajoute des comptes sans recalibrer les cartes.

| Taille | Pg moyenne avant → après | Blocs Pg ≥ 0,5 avant → après |
|---|---|---|
| 12 | 15.5% → 10.0% | 14.4 → 11.7 |
| 20 | 14.7% → 10.4% | 35.5 → 34.9 |
| 30 | 14.8% → 11.0% | 81.8 → 86.9 |

Le résidu absolu maximal du bilan est 5.4e-12 en unités relatives. Les signatures historiques restent conservées dans le test. La comparaison ne mesure ni les chances de finir une partie ni le temps de retour.

## Premières simulations Expert

Les 60 graines suivent la même suite de départ du robot. Les valeurs sont des mesures locales et ne permettent pas d’établir une dominance entre stratégies.

| Branche et stratégie | Victoires sur 60 | Valeur nette médiane | Mois moyens |
|---|---:|---:|---:|
| Intégration, guide | 24 | 6,6 M$ | 169 |
| Intégration, priorité zone 3D | 25 | 13,4 M$ | 150 |
| Intégration, stratégie frac | 24 | 5,9 M$ | 176 |
| L2, guide | 20 | 6,6 M$ | 185 |

La médiane du guide est identique dans cette série, mais le nouveau modèle produit quatre victoires de moins et des parties plus longues en moyenne. La série L2 précède le changement des potentiels secondaires 7647ab0. Les observations individuelles par graine et les autres modes restent nécessaires pour comparer le risque économique.

## Résultats appariés par graine

Les mêmes 60 graines et bassins sont utilisés dans chaque paire, avec la stratégie du guide. Les intervalles ci-dessous résultent de 2 000 rééchantillonnages des paires.

| Mode | Victoires référence → L2 | Écart de victoire et IC 95 % | Écart de durée moyenne et IC 95 % |
|---|---:|---:|---:|
| Junior | 35 → 29 sur 60 | −10,0 points [−20,0 ; 0,0] | +24,9 mois [5,0 ; 47,2] |
| Expert | 24 → 20 sur 60 | −6,7 points [−16,7 ; 3,3] | +16,3 mois [2,0 ; 33,5] |

Les parties sont plus longues dans les deux séries. L’intervalle de victoire atteint zéro dans les deux cas. Les références et les journaux appariés figurent dans results/L2-*-apparie.json et les journaux associés. Le navigateur a interrompu la première série Découverte avant écriture du résultat. Une reprise par lots indépendants a été lancée.

En Découverte, la reprise par petits lots a produit 60 paires avant la correction du guide. Deux parties de référence et trois parties L2 se bloquent, dont une sur la même graine. Sur les 56 paires arrivées à leur terme des deux côtés, les deux versions gagnent 55 parties. L’écart de valeur nette moyenne est de −0,225 M$ pour L2, avec un intervalle bootstrap de −0,555 à +0,080 M$. Les parties bloquées sont conservées dans les données brutes et exclues de ces métriques. La comparaison est relancée avec la même correction du guide sur les deux versions.

Après correction du guide dans les deux versions, les 60 paires Découverte se terminent sans blocage. La référence gagne 57 parties et L2 en gagne 58. L2 ajoute en moyenne 3,77 mois, avec un intervalle bootstrap de 0,40 à 7,93 mois. L’écart de valeur nette moyenne est de −0,233 M$, avec un intervalle de −0,538 à +0,072 M$. Les résultats bruts et appariés sont dans results/L2-decouverte-apres-guide*. La référence est dev/geoexplorer-scientific-consolidation avec la comptabilité L3 et le correctif 2d9b165. Le candidat est dev/L2-decouverte au commit b83d502. Ces résultats comparent des versions du jeu et n’isolent pas toutes les modifications du moteur.

## Pièges non alimentés et reprise du bonus de province

Le bilan principal fournit le volume reçu de chaque cuisine. Quand le réservoir principal ne reçoit aucun volume et que le modèle ne détecte aucun apport par juxtaposition de faille, le facteur de charge et la probabilité réelle de découverte conventionnelle valent zéro. La sismique continue de simuler une observation incertaine. Le premier forage guidé de Découverte doit viser un bloc alimenté. La fracturation repose sur son propre modèle et les systèmes secondaires explicites gardent leur propre charge. Les anciennes sauvegardes relisent les probabilités qu'elles ont enregistrées.

Le bonus pédagogique sélectionne désormais un piège qui possède une cuisine d'origine et peut atteindre le seuil avec sa géométrie actuelle. Il renforce le score des cuisines voisines en incluant la cuisine dominante du piège. Le calcul du bilan physique précède l'application du bonus.

| Série de 216 cartes | Échelle | Minimum du meilleur prospect avant → après | Cartes avec trois voisins à 40 % après |
|---|---:|---:|---:|
| Historique | 2 | 27 → 52 % | 97 % |
| Graines réservées | 2 | 7 → 26 % | 93 % |
| Historique | 3 | 36 → 54 % | 97 % |
| Graines réservées | 3 | 10 → 53 % | 97 % |

La série réservée reprend la matrice de neuf bassins et trois tailles en décalant la graine de 400 057. L'échelle 3 est celle des nouvelles parties. Elle satisfait aussi le critère de deux prospects à 50 % sur au moins 95 % des cartes dans les deux séries. L'échelle 2 reste vulnérable sur la série réservée. Les critères d’effet global des failles et de proportion de bons prospects à Paris restent ouverts.

Les étiquettes pauvre, moyen et riche décrivent le potentiel régional par rapport aux cartes du générateur. Pour l’échelle 3, les seuils de 5,5 et 11,8 % correspondent aux 20e et 80e centiles de 432 nouvelles cartes. Sur 432 autres cartes, la répartition est de 91 pauvres, 276 moyennes et 65 riches. Le test historique sur 450 cartes donne 88, 288 et 74. Les probabilités de découverte et la moyenne chiffrée conservent leurs valeurs. Les échelles historiques gardent leurs propres seuils. Les mesures et le script `tools/mesurer-richesse-L2.js` permettent de reproduire la décision.

### Recette économique du candidat avec charge nulle

Les 60 graines de chacun des trois modes sont appariées à la branche de consolidation utilisée comme référence. Le robot suit le guide. Les 180 paires se terminent sans blocage.

| Mode | Victoires sur 60, référence → candidat | Écart du taux et IC 95 % | Durée moyenne ajoutée et IC 95 % |
|---|---:|---:|---:|
| Découverte | 57 → 58 | +1,7 point [0,0 à +5,0] | +4,5 mois [+0,2 à +9,9] |
| Junior | 35 → 28 | −11,7 points [−21,7 à −1,7] | +30,3 mois [+10,7 à +54,4] |
| Expert | 24 → 18 | −10,0 points [−20,0 à −1,7] | +22,4 mois [+8,2 à +40,2] |

Les intervalles proviennent de 2 000 rééchantillonnages des paires. Ces résultats concernent le guide et les graines choisies. Ils n'établissent pas les chances de victoire des joueurs humains ni l'effet d'une stratégie alternative. Les fichiers `results/L2-charge-zero-*-candidat.log` et leurs comparaisons appariées contiennent les mesures. Le robot n'utilise pas la reprise des puits.

### Contrôles encore ouverts

Sur les 60 cartes du test des failles, les pièges de faille reçoivent une charge dans 245 cas sur 841 (29 %), contre 1 446 sur 7 506 blocs hors faille (19 %). Sur l'ensemble des blocs, leur Pg moyenne est de 8,6 %, contre 8,0 % hors faille et 3,8 % pour les drains. Le ratio piège sur hors faille est d'environ 1,07, pour un critère d'au moins 1,25. Parmi les seuls blocs chargés, la Pg moyenne vaut environ 29 % pour les pièges de faille et 42 % hors faille. Cette comparaison agrège plusieurs bassins et ne mesure pas un effet causal du rôle de la faille.

Les cinq cartes du test de Paris ont 53 blocs au-dessus de 40 % sur 720 (7,4 %, pour un critère de 13 à 19 %). En appliquant fictivement la charge maximale aux seuls blocs déjà alimentés, 175 blocs pourraient dépasser ce seuil. Cet indicateur borne l'effet du score à géométrie donnée et ne constitue pas un scénario de bilan matière. Les tests de géométrie des plis réussissent.

Le [diagnostic du premier puits à marge positive](DIAGNOSTIC_PREMIER_PUITS.md) sépare l’accès à une première production des coûts engagés et mesure la sensibilité du robot à une autre règle de choix des coupes.

## Contre-épreuve Paris et expérience sur les failles

Sur 60 cartes terrestres de Paris en grille 12, avec les graines `490027 + i × 1153` pour `i` de 0 à 59, les blocs au-dessus de 40 % représentent en moyenne 11,98 % dans la consolidation et 8,65 % dans L2. L'écart apparié vaut −3,33 points (IC bootstrap à 95 % de −4,75 à −1,94). Les valeurs par carte figurent dans `results/L2-paris-graines-reservees.json`. Le test historique garde ses cinq cartes et ses seuils d'origine.

L'expérience de transport autorise les petites fermetures classées pièges de faille à recevoir une charge, et comptabilise la fuite des drains lorsque la faille traverse la couverture. Le contrôle historique des failles passe. Sur la série réservée, le rapport de Pg piège sur hors faille atteint 2,40, et le rapport drain sur hors faille vaut 0,20. La variante conserve la matière par phase avec un résidu absolu inférieur à 3 × 10⁻¹³ dans ces séries. Elle donne 8,56 % dans la série réservée de Paris. La variante et ses résultats détaillés restent sur la branche expérimentale [dev/L2-transport-failles](https://github.com/PAT-guy/GeoExplorer/tree/dev/L2-transport-failles).
