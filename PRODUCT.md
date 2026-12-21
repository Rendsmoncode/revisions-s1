# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Un seul utilisateur : Ayoub, étudiant en Master CCA (Intec/Cnam), qui révise les partiels du semestre 1 (Finance et Contrôle de gestion le 13/01/2027, Management des SI le 15/01/2027) en parallèle d'un travail. Il révise sur téléphone en déplacement (transports, avion, train, souvent hors ligne, par petits moments), sur téléphone le soir chez lui (séances de 1 à 2 h 30), et sur PC pendant les séances longues, avec ses PDF de cours ouverts à côté.

## Product Purpose
Dire chaque jour quoi réviser et donner tout le nécessaire pour le faire : la séance du jour avec ses pages de cours, la fiche à lire, puis l'entraînement (cartes mémoire en répétition espacée, QCM style annales, carnet d'erreurs, chrono d'épreuve blanche). Le succès : valider les trois matières en suivant le planning malgré les imprévus.

## Positioning
Construite à partir de ses propres cours et annales : chaque séance, fiche, carte et question renvoie au numéro de page exact du PDF de cours ou au corrigé d'annale. Le planning suit ses vraies contraintes (travail, voyages, empêchements) et se refait quand il prend du retard.

## Operating Context
Appli web installable (PWA) qui marche hors ligne, hébergée sur GitHub Pages. Ouverte d'abord pour « voir quoi réviser aujourd'hui ». Lecture longue de fiches (formules, tableaux, exercices avec corrections cachées) sur petit écran. Examens sans calculatrice : « posez le calcul ».

## Capabilities and Constraints
Écrans : Accueil (séance du jour, partiels, progression, raccourcis), Agenda (calendrier 15/12 → 15/01, détail du jour, « séance faite »), Fiches (liste, recherche, lecture), Cartes mémoire (boîtes de Leitner), QCM, Carnet d'erreurs, Chrono d'examen, Réglages (export/import de la progression, thème, installation). Code statique sans framework : index.html, css/app.css, js/app.js, data/*.json, sw.js. Progression en localStorage (préfixe `rs1.`), à ne jamais casser. Le contenu HTML des fiches (data/fiches.json) utilise les classes `.pages .idee .f .piege .exam .cards .card .why .note`, `h2.s`, `details`, `table` et les classes matière `FIN CDG MSI`. Mode clair et sombre.

## Brand Commitments
Nom : « Révisions S1 ». Interface en français, tutoiement, phrases simples. Trois matières identifiées par une couleur chacune : Finance, Contrôle de gestion, Management des SI. Pas d'orange (demande explicite).

## Evidence on Hand
Contenu réel : data/agenda.json (planning), data/fiches.json (fiches), data/fin.json, cdg.json, msi.json (chapitres, cartes, QCM). Rien d'autre à inventer.

## Product Principles
- La séance du jour d'abord : en ouvrant l'appli, on sait quoi faire en moins de trois secondes.
- Lisible partout : texte confortable sur téléphone, contraste suffisant, rien de trop chargé.
- Donne envie : ni austère ni gadget.
- Toujours sourcé : pages de cours et corrigés affichés, jamais de contenu inventé.
- Fiable hors ligne.

## Accessibility & Inclusion
Lecture prolongée sur petit écran, parfois en mouvement : taille de texte confortable, contraste AA minimum, cibles tactiles d'au moins 44 px.

## Direction visuelle (v3)

Application moderne et sobre, dans l'esprit d'Apple (Calendrier, Rappels, Santé), Linear / Notion et Duolingo : fond gris clair, cartes blanches, listes groupées, une seule police (Geist, hébergée sur le site), couleur réservée aux actions et aux matières (bleu Finance, violet CDG, vert MSI, rouge examens). Pas de verre, pas de dégradés, pas d'orange. Clair ou sombre selon le téléphone.
