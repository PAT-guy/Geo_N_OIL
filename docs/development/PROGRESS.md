Départ main 8141bb769d81421d255ba2e72cde113ca46684fe (V5.283). Le commit courant est donné par git rev-parse HEAD sur dev/geoexplorer-scientific-consolidation.
L7 en cours. Aucun lot clos. Les cinq pièces contractuelles manquent. Référence npm test en cours, aucune conclusion globale. Prochaine action — tester les verdicts synthétiques.
L7 — contrôles synthétiques terminés. Suite intégrale en attente. Étape suivante L6.
L6 — prévalidation et décompactage avant mutation. Rollback après erreur de rendu et quotas à compléter.
L1 — contexte des puits secondaires corrigé. Complétions multiples à traiter avec L3.
L4 indépendant de L2. Contrôles de géométrie de base réussis, poursuite L5.
L5 — arrêts corrigés. L2 isolé sur dev/L2-charge (11 signatures incompatibles). L3 à comparer à la conversion de prix imposée par le test historique.
L8 — limites FR/EN du NTG, récupération, PVT, DHI et maturation ajoutées au glossaire. glossaire_reel réussi. Fenêtres de forage à revoir.

## Rapprochement avec l’audit

Les cinq pièces Audit_GeoExplorer_8141bb7 ont été reçues. ANOMALIES.md reprend précisément les 29 identifiants. Le protocole directeur fourni par le propriétaire autorise l’implémentation sur branche, tandis que le plan de correction décrit le périmètre de l’audit initial.

La suite d’intégration a démarré sur f8c0e9d avec node tools/run_tests.js --skip sim_ --json ../integration-results.json. La référence locale a été interrompue, avec l’échec mobile documenté dans TEST_RESULTS.md. Les deux séries restent à comparer intégralement.

Reprendre L2 et L3 sur leurs branches avec les cas numériques de 05_Plan_validation_scientifique_GeoExplorer.md. Vérifier en priorité l’absence de source secondaire GEO-007, la capacité propre de chaque horizon PET-001 et la provenance des estimations PET-002. L12 dépend de la validation de cette comptabilité.

Corrections indépendantes vérifiées sous Chromium : GEO-007, fenêtres de forage DRL-001 et sélection clavier SPA-003. comparer_bassins.js lance la comparaison appariée de 30 graines par bassin et taille entre deux versions. Cette série ne remplace pas l’essai de stratégies économiques ni la calibration géostatistique prévus par l’audit. Les lots L10 à L12 restent à réaliser et L11 est facultatif. L12 dépend des invariants de comptabilité matière.
L3 sur dev/L3-phases. Le plafond secondaire suit l’horizon, avec débit écrêté avant valorisation et registre partagé par bloc et horizon. Le bloc-diagramme de gisements et les flux commerciaux par phase nécessitent encore une recette. Pour PET-002, le panneau propose deux intervalles conditionnels si le fluide est inconnu. Les données historiques mélangées restent à migrer explicitement.

Sur l’intégration, le test PWA échouait en cherchant geoexplorer-v1. Le contrôle utilise désormais les caches GeoExplorer présents et confirme 15 ressources mises en cache. La suite intégrale a été relancée dans une copie détachée de 5716081. La première série ne donne pas de verdict global.

La suite de la branche d’intégration 5716081 s’est terminée avec 242 réussites, 26 observations, 3 mesures et 6 scripts ignorés, sans échec ni délai dépassé. La configuration exclut sim_.

L3 utilise désormais le format 4 et conserve les équivalents historiques ambigus à part. Le pétrole secondaire rejoint le stock en mode stockage, dans la limite de sa capacité, et le gaz secondaire suit son prix au Mcf. Le surplus d’huile est vendu au prix du mois. La capacité de traitement et le routage des flux secondaires restent à raccorder au calcul d’infrastructure. Vérifier également l’historique de pression des complétions et la comptabilité complète par phase dans les tableaux de gisements avant intégration.

L3 — l’huile secondaire terrestre partage le traitement, le transport et la file de vente différée. Le registre compte l’extraction brute dans son horizon. La part traitée seule entre dans le stock commercial ou la vente du mois. Les fiches de gisement affichent les cumuls attribués, par unité et par complétion, ainsi que l’historique non ventilé. Les installations du jeu n’ont pas de plafond pour le gaz sec. Le modèle secondaire utilise un débit d’huile sans eau associée et le taux effectif de décote du champ. Les coûts, la déplétion et les profils de pression détaillés de chaque complétion restent à valider. L3 reste isolé.

## Recette et reprise

Le brouillon GitHub #206 suit dev/geoexplorer-scientific-consolidation vers main. La recette L3 reste séparée sur dev/recette-audit. Ce candidat contient la restauration des unités et la gestion du registre par phase jusqu’à 85f6968, ainsi que les corrections indépendantes jusqu’à 563f1c8. Il faut y ajouter la restauration des contrôles avancés c0227aa et les séries de débit f54c849 avant la recette du dernier commit.

Le premier essai global de L3 avait un échec de latence quiz_generes. La recette intermédiaire a aussi signalé un attribut ARIA mal traduit, corrigé sur la branche d’intégration puis inclus dans dev/recette-audit. Conserver les preuves d’échec et vérifier le test anglais sur le nouveau candidat.

L2 dispose d’un bilan huile/gaz et par cuisine sur dev/L2-bilan-phases. La comparaison appariée de 990 mondes établie sur ca7f9b2 est dans CALIBRATION_L2.md. Une baisse de Pg est visible dans les trois tailles. Attendre la comparaison de stratégies et conserver le test de signatures de référence avant de stabiliser le nouveau générateur. L11 reste facultatif. L12 attend la recette des invariants de comptabilité et du modèle de charge.

La série GitHub 443 valide le candidat L3 0ad7b07. L3 est intégré à dev/geoexplorer-scientific-consolidation. Les données de production de la future vue doivent provenir de ce registre. La comparaison L2 reste indépendante. En Découverte, le robot s’arrête avec un statut bloqué après douze tours consécutifs sans évolution de l’état observé. Ce statut est exporté par graine et doit être distingué des résultats de parties terminées.
L2 hors intégration — bilan_charge réussi. Première génération, cuisine_mature 2/1440 cartes déficitaires, puis correction du potentiel froid. systemes_superposes 11 signatures différentes, conserver les références historiques. Comparer les distributions avant intégration.
