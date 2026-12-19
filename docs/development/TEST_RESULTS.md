npm ci avec cache temporaire, Playwright 1.63.0, Chromium Headless Shell 1243. Premier lancement interrompu (Chromium système refuse file://). Relance sur copie isolée de main. Inventaire de 271 scripts. Captures accueil et jeu 1366 × 768 et sauvegarde 5151 locales.
L7 — node --test tools/runner.test.js réussi. Historique complet exigé pour les quatre anciennes versions. CI distante à vérifier.
L6 — export_import, sauvegardes_anciennes (V4.45, V4.56, V4.63, V4.71), import_integrite et pwa_offline réussis. Cache simulé.
L1 — reservoir_secondaire, injection_co2, pvt_bilan_matiere et approfondissement réussis.
L4 — datum_zero et volume_couches réussis. Épaisseurs 50 et 50 m pour les toits 0 et 100 m.
L5 — arrets_physiques reproduit avant correction 1 000 unités cumulées sur chacun des deux puits à l’arrêt. Réussi après correction, ainsi que informateur.
L6 — import_quota, import_integrite, export_import et sauvegardes_anciennes réussis avec restauration transactionnelle. L5 — production_avancee, fluides_qualite, eau_bsw et injection_eau réussis.
L9 — carte_mobile_compacte échoue sur main à 368 px. Après ajustement de la barre, grille à 322 px, cellules de 28 px. carte_mobile_compacte, tactile_mobile et cartes_fluides_mobile réussis.
GEO-007 : source_secondaire_absente et systemes_superposes réussis. DRL-001 : fenetre_programme et programme_forage réussis. SPA-003 : volume_couches réussi, dont deux déplacements au clavier et ouverture de la fiche.
L3 — phases_physiques, reserves_plafond, volume_en_place, bilan_exploitation, economie_industrie et arrets_physiques réussis en local.

Suite L3 au commit 1b73529 avec --skip sim_ : 242 réussites, 26 observations, 3 mesures, 6 ignorés et 1 échec. quiz_generes a mesuré 191 ms par manche et a dépassé son seuil de performance. Les contrôles fonctionnels du même script étaient verts.

Après raccordement des flux secondaires, phases_physiques, traitement_transport et arrets_physiques réussissent. Le cas mixte valide qu’un puits à gaz participe à la saturation de la route via son huile secondaire, sans bridage du gaz principal. Le test de comptabilité vérifie 40 bbl extraits, dont 10 traités et 30 différés, et un débit de gaz de 1 000 Mcf.
Le seuil de quiz_generes reste à 180 ms. La relance L3 a mesuré 196 ms et le contrôle sur la branche d’intégration 5716081 a mesuré 267 ms. Les séries se sont chevauchées après la mesure L3. Elles établissent un dépassement sur les deux branches dans cet environnement et ne permettent pas de mesurer un écart imputable à L3.
L3 — vérifications du plafond et de l’indépendance des pressions dans phases_physiques, ainsi que arrets_physiques, traitement_transport et pvt_bilan_matiere réussies.
Recette L3 — sous EOR, le scénario mixte extrait exactement les 500 bbl d’huile et 1 000 Mcf de gaz encore disponibles dans deux horizons indépendants. reserves_plafond et phases_physiques réussissent.
CI #438 (L3) : 242 réussites et trois échecs. Les fixtures autosave, pwa_offline et reservoirs_secondaires ont été corrigées et leurs tests repassent localement. Le contrôle anglais intégral du candidat corrigé est vert.

La série GitHub 442 de l’intégration termine avec 244 réussites, 26 observations, 3 mesures et 6 exclusions. La série 440 du candidat L3 a un échec isolé sur rig_forage. Le test utilisait des tirages différents à chaque lancement. Sur 160 scénarios reproductibles, le test local passe avec les seuils précédents. Les stratégies sans anticipation enregistrent 0,33 contre 0,11 et 0,69 contre 0,26 venues par puits dans les deux comparaisons. Une nouvelle suite GitHub a été déclenchée pour L3.

Découverte : le diagnostic de la graine 2430 montrait une boucle du guide sur les mêmes extrémités de coupe, au mois 14. Après la correction du choix de coupe, cette graine va jusqu’au mois 120 sans blocage. guide_nouvelle_coupe et decouverte_chemin passent. Les séries appariées signalent explicitement les parties bloquées et les excluent des intervalles calculés sur les paires terminées.
Après correction, cuisine_mature 1 440/1 440 cartes, charge_origine et maturite_coupe réussis. systemes_superposes échoue sur les 11 signatures primaires. Aucun seuil ni hash changé.
