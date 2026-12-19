# Accès au premier puits à marge positive

La mesure compare 60 graines par mode sur la consolidation scientifique `20270be` et sur le candidat L2 `76d42ae`. Le moteur de jeu est évalué sans modification. Un puits atteint le seuil quand il est en production et que `wellEconomics(w).net` est positif après un passage de mois. Cette marge d’exploitation mensuelle précède fiscalité et financement. Le remboursement de l’investissement initial est une autre mesure.

## Premier résultat d’exploitation positif

| Mode | Parties avec une marge positive avant la fin du mois 60, référence → L2 | Mois médian parmi les parties qui l’atteignent | Décaissement ponctuel net médian, en M$ |
|---|---:|---:|---:|
| Découverte | 60 → 60 | 2 → 2 | 2,52 → 2,36 |
| Junior | 43 → 39 | 4 → 4 | 5,73 → 5,73 |
| Expert | 31 → 26 | 3 → 3 | 4,99 → 5,00 |

Le décaissement ponctuel net est la baisse du budget depuis le lancement après retrait des flux mensuels d’exploitation et de dette. Il inclut les études, le forage et ses régularisations, ainsi que l’effet net des autres opérations ponctuelles. Le coût des études est mesuré séparément au moment de leur paiement. Sur les paires qui atteignent le seuil dans les deux versions, les écarts moyens de dépenses d’études sont de −0,009 M$ en Junior et −0,007 M$ en Expert. Les intervalles bootstrap à 95 % couvrent zéro.

Les écarts de fréquence d’accès au seuil valent −6,7 points en Junior (IC 95 % de −16,7 à +3,3) et −8,3 points en Expert (−18,3 à 0,0). Les cartes Junior et Expert proposent chacune environ 2,8 blocs de moins au-dessus de 40 % de chances de découverte, en moyenne de 18,5 à 15,7. Le premier bloc foré reste à peu près au même rang relatif dans la carte sur les paires où les deux versions forent. La série ne montre pas de hausse nette des coûts de démarrage.

Sur les campagnes complètes déjà mesurées aux mêmes graines, les paires qui atteignent le seuil des deux côtés passent de 29 à 26 victoires en Junior et de 18 à 17 en Expert. Dans les autres paires, les victoires passent de 6 à 2 et de 6 à 1. Il s’agit d’un regroupement descriptif, conditionné par ce que font les deux versions au début de la partie.

## Sensibilité au choix de la coupe

Le robot historique démarre ses coupes hors Découverte au plus haut structural. Quand le guide demande de chercher ailleurs, cette règle peut reproposer le même profil. La stratégie `profils` conserve le premier choix et part ensuite du meilleur haut structural encore dépourvu de sismique 2D. Elle utilise l’information du joueur et ne modifie aucun paramètre du moteur.

Les reprises ciblent les graines où le candidat historique ne lance aucun forage en 60 mois. Les deux versions rejouent les mêmes graines.

| Mode | Graines ciblées | L2 lance un forage avec `profils` | L2 atteint une marge positive avec `profils` | Référence atteint une marge positive avec `profils` |
|---|---:|---:|---:|---:|
| Junior | 7 | 7 | 5 | 7 |
| Expert | 11 | 7 | 2 | 5 |

Dans les quatre reprises Expert du candidat qui restent sans forage, la dernière action affichée est une fracturation que le guide juge trop chère pour le budget disponible, compte tenu de la réserve qu’il exige. Les coûts affichés se situent entre 5,63 et 7,13 M$. Ce sous-échantillon repère un blocage précis. Sa sélection exclut toute extrapolation directe aux 60 graines complètes.

Les mesures soutiennent un essai du guide qui diversifie les coupes, puis vérifie la présence d’une option finançable avant de proposer un puits conventionnel ou une fracturation. Une hausse générale du budget ne découle pas de ces résultats.

## Reproduction

Le script `tools/tests/sim_equilibrage.js` accepte `GEO_SIM_FIRST_WELL=60` et le chemin de la version de jeu avec `GEO_SIM_INDEX`. Lancer le mode et la stratégie `base` en lots de 12 aux décalages 0, 12, 24, 36 et 48. Écrire les journaux dans un répertoire sous les noms `reference-<mode>-base-<décalage>.log` et `candidat-<mode>-base-<décalage>.log`. Lancer ensuite `python3 tools/analyser-premier-puits.py <répertoire-des-journaux> docs/development/results`. Les fichiers `L2-premier-puits-base.jsonl` et `L2-premier-puits-base-paires.json` donnent les observations et les comparaisons appariées.

Pour les reprises ciblées, sélectionner dans le journal initial les graines du candidat dont `firstDrill` vaut `null`. Utiliser la stratégie `profils` et transmettre les indices de graine `(graine − 5) / 97` dans `GEO_SIM_SEED_INDICES`, séparés par des virgules. Les résultats sont dans `L2-premier-puits-profils.jsonl`.

## Recette du guide après correction

Le guide choisit le meilleur délai de retour estimé parmi les fracturations qui respectent la réserve. Quand aucune ne peut être engagée, les options conventionnelles redeviennent accessibles. La nouvelle coupe avancée vise un bloc sans sismique 2D et vérifie le coût du profil avant de le proposer. Le joueur garde la décision de lancer la sismique.

| Mode | Graines | Première marge positive en 60 mois, guide précédent → corrigé | Aucun forage, guide précédent → corrigé |
|---|---:|---:|---:|
| Découverte | 12 | 12 → 12 | 0 → 0 |
| Junior | 60 | 39 → 56 | 7 → 0 |
| Expert | 60 | 26 → 48 | 11 → 0 |

Les quatre cas Expert où une fracturation dépassait le budget atteignent une marge positive. Parmi les paires qui atteignent le seuil des deux côtés, les études coûtent en moyenne 0,43 M$ de plus en Junior et 0,19 M$ de plus en Expert. Le décaissement net augmente de 0,73 et 0,36 M$ respectivement. Ces résultats mesurent l'effet combiné d'une sélection de pistes finançables et de coupes effectivement différentes. Le sondage Découverte porte sur douze graines.

Les observations individuelles figurent dans `results/L2-guide-financable-premier-puits.jsonl`.

### Campagnes complètes avec le guide corrigé

| Mode | Victoires sur 60, avant → après | Écart de durée moyenne | Écart de valeur nette moyenne |
|---|---:|---:|---:|
| Junior | 28 → 41 | −55,4 mois | +5,0 M$ |
| Expert | 18 → 32 | −59,4 mois | +6,0 M$ |

Les 120 paires se terminent. Les intervalles bootstrap à 95 % des écarts de taux de victoire sont de +11,7 à +31,7 points en Junior et de +11,7 à +35,0 points en Expert. Ce test compare les comportements d'exploration sur le même moteur L2. Le robot précédent peut retracer les mêmes profils, alors que le nouveau guide choisit une coupe différente. Le résultat ne mesure donc ni l'effet propre du budget ni les taux de victoire des joueurs humains. Les données brutes et les comparaisons figurent dans `results/L2-guide-financable-*-campagne*.{log,json}`.

### Géologies comparées avec le même guide corrigé

| Mode | Victoires sur 60, consolidation → L2 | Écart de durée, L2 moins consolidation |
|---|---:|---:|
| Junior | 43 → 41 | +9,8 mois |
| Expert | 34 → 32 | +18,6 mois |

L'écart de victoire vaut −3,3 points dans chaque mode. Les intervalles bootstrap couvrent zéro dans les deux séries. L'intervalle de durée couvre zéro en Junior (−7,5 à +28,9 mois). En Expert, il va de +2,2 à +36,4 mois. Le guide résout le blocage de démarrage observé, et l'allongement des parties Expert reste visible à guide identique.

Sur 24 graines réservées par mode, le guide corrigé mène à une première marge positive dans 22 parties Junior sur 24, contre 18 avec le guide précédent. En Expert, la comparaison passe de 17 à 19 sur 24. Chacun des deux groupes avait deux parties sans forage avec le guide précédent, et zéro avec le guide corrigé. Les échantillons réservés utilisent les décalages 1200 et 1212 du simulateur de premier puits.

La référence utilise le fichier de jeu de `20270be` avec le même diff du guide appliqué à `index.html`. Les fichiers `L2-guide-financable-*-reference.log` et `L2-guide-financable-*-guide-constant.json` accompagnent la comparaison à guide identique. Les premières marges sur graines réservées sont dans `L2-guide-financable-graines-reservees.jsonl`.
