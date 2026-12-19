# Vérification des signatures L2

La comparaison reprend les 33 mondes de systemes_superposes.js. Elle utilise 11 bassins, les graines 41 à 43, une carte 14 × 14 et les conditions du test historique. La référence est 8141bb7. Le candidat est b83d502.

Sur 6 468 blocs, 6 309 scores de charge changent et 5 977 probabilités changent. La profondeur, la position, le statut marin, la géométrie et les propriétés des couches, la qualité, le facteur de piège, le facteur de réservoir et le facteur de couverture sont identiques dans les 33 mondes.

Le comparateur reconstitue exactement les 11 anciennes empreintes de V5.283. Il relève séparément les nouvelles empreintes composites L2 et les empreintes des seules propriétés stables. Le test geometrie_charge_l2.js vérifie ces propriétés contre les valeurs générées sur 8141bb7. Le test systemes_superposes.js conserve la référence historique dans le fichier et vérifie la reproductibilité du nouveau modèle avec son propre jeu d’empreintes. Les contrôles de présence des couches, de chronologie, de fluides, d’identification et de sauvegarde continuent de s’exécuter.

La comparaison détaillée est disponible dans results/signatures-l2-detaillees.json. Elle vérifie la géologie et la reproductibilité des cas choisis. Les mesures économiques séparées restent interprétées par niveau et ne justifient pas de modifier silencieusement les probabilités ou les budgets.

## Recette combinée

La suite locale complète du candidat 3581d5f a produit 240 réussites, 26 observations, 3 mesures, 6 exclusions et 8 échecs. autosave dépasse le budget existant. echelle_blocs et facies_chenaux comparent d’autres signatures historiques. calibration_3d, calibration_bassin, faille_drain_piege, plis_realistes et province_productive relèvent des écarts sur des indicateurs de jeu. La validation géométrique des 33 mondes ne couvre pas ces critères de calibration.

Le correctif de taille conserve cinq décimales pour les potentiels secondaires destinés au registre, avec un minimum de 0,00001 pour préserver la distinction entre un potentiel positif et une absence de potentiel. Le bilan des cuisines reste calculé à pleine précision. autosave et bilan_charge repassent localement. Les sept autres échecs restent ouverts.

Les signatures d’échelle et de faciès mélangent elles aussi la qualité et la probabilité. comparer-facies-L2.js reconstitue les neuf signatures historiques et vérifie l’égalité exacte de la profondeur, des couches, de la qualité et du faciès sur les 41 mondes correspondants. echelle_blocs et facies_chenaux valident séparément la qualité historique et la nouvelle signature composite. Leurs autres assertions sont conservées.

L’incertitude 3D a été mesurée sur deux séries de 60 mondes. Sans changement, la couverture observée était de 86,8 % et 87,1 %. Un facteur de 0,8 sur le rayon donne 79,7 % et 79,6 % sur l’ensemble et 65,0 % et 66,4 % pour les prospects annoncés à 20 % ou plus. La probabilité affichée et les seuils du test sont conservés. calibration_3d passe avec une couverture de 79 %. Les mesures concernent les nouvelles études et ne recalculent pas les études sauvegardées.

Quatre contrôles restent ouverts : calibration_bassin, faille_drain_piege, plis_realistes et province_productive.
