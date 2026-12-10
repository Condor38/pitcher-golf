# ⛳ Pitcher Golf

Application web communautaire de golf — **version de base (MVP)** issue du business plan Pitcher.
Le cœur de l'app : **le jeu** — enregistrement des cartes de score, statistiques, amis, défis et partage des performances.

## 🚀 Lancer l'application

Aucune installation ni build nécessaire :

1. Télécharger / cloner le projet
2. Ouvrir `index.html` dans un navigateur (Chrome, Safari, Firefox, Edge)

> Astuce mobile : ouvrir l'URL puis « Ajouter à l'écran d'accueil » pour une expérience plein écran.

## ✨ Fonctionnalités (périmètre « versions de base » du business plan)

### Connexion
- **Écran d'accueil avec inscription** : nom, prénom, adresse e-mail, pseudo, mot de passe (stocké haché en local — pas de backend en V1)
- **Connexion** par pseudo ou e-mail, déconnexion, session persistante
- **Mode démonstration** pour explorer l'app avec des données d'exemple sans créer de compte
- La création d'un compte part d'un historique vierge tout en gardant la communauté de démonstration

### Parcours
- **21 parcours réels pré-intégrés** (Rhône-Alpes & Suisse, dont les 6 golf parcs Migros) avec données officielles : **par et handicap (SI) de chaque trou, distances (m), CR et Slope** :

| Parcours | Lieu | Par | CR / Slope |
|---|---|---|---|
| Golf Club de Genève | Vandœuvres, Suisse 🇨🇭 | 72 | 72.9 / 132 |
| Golf Club de Lausanne | Lausanne, Suisse 🇨🇭 | 72 | 73.5 / 143 |
| Crans-sur-Sierre — Sev. Ballesteros | Crans-Montana, Suisse 🇨🇭 | 71 | 72.2 / 140 |
| Golf Domaine de Divonne | Divonne-les-Bains, Ain 🇫🇷 | 72 | 71.7 / 131 |
| Evian Resort — Champions Course | Évian-les-Bains, Haute-Savoie 🇫🇷 | 72 | 71.8 / 145 |
| Golf Club de Chamonix | Les Praz, Haute-Savoie 🇫🇷 | 72 | 71.4 / 125 |
| Golf Club de Lyon — Les Sangliers | Villette-d'Anthon, Isère 🇫🇷 | 72 | 72.8 / 134 |
| Golf Club de Lyon — Les Brocards | Villette-d'Anthon, Isère 🇫🇷 | 72 | 71.3 / 125 |
| Golf Club Esery — Sacconay | Reignier-Esery, Haute-Savoie 🇫🇷 | 72 | 73.7 / 146 |
| Golf & Country Club de Bossey | Bogève, Haute-Savoie 🇫🇷 | 71 | 71.6 / 140 |
| Golfpark Otelfingen — Lägern | Otelfingen, Zurich 🇨🇭 | 72 | 73.3 / 133 |
| Golfpark Moossee — Bern 18 | Moosseedorf, Berne 🇨🇭 | 72 | 73.5 / 132 |
| Golfpark Holzhäusern — Zugersee | Holzhäusern, Zoug 🇨🇭 | 72 | 71.9 / 133 |
| Golfpark Waldkirch — Orange | Waldkirch, Saint-Gall 🇨🇭 | 71 | 70.9 / 133 |
| Golfparc Signal de Bougy | Bougy-Villars, Vaud 🇨🇭 | 70 | 68.4 / 123 |
| Golfpark Oberkirch — Campus | Oberkirch, Lucerne 🇨🇭 | 32 (9 t) | — |
| Golfpark Oberkirch — 18 trous Panorama | Oberkirch, Lucerne 🇨🇭 | 71 | 71.8 / 139 |
| Domaine Impérial | Anières, Genève 🇨🇭 | 72 | 73.2 / 132 |
| Golf de Vuissens | Vuissens, Fribourg/Vaud 🇨🇭 | 72 | 72.4 / 133 |
| UGolf des Trois Vallons | L'Isle-d'Abeau, Isère 🇫🇷 (9 t ×2) | 72 | 71.6 / 143 |

- La carte de score affiche pour chaque trou : **par, handicap de trou, distance et coups reçus** (répartition EGA selon le SI)
- **Ajouter un parcours** : nom, ville/région, 9 ou 18 trous, **par de chaque trou modifiable** avec par total calculé en direct
- Les parcours ajoutés sont disponibles partout (nouvelle partie, invitations, défis) et gérables dans **Profil → Mes parcours**
- Sources : sites officiels des clubs et cartes de score officielles Migros (PDF), souslepar.com, flyawaygolf.com, offcourse.co, allsquaregolf.com, provisualizer.com, golfclub-oberkirch.ch, golfify.io, 1golf.eu
- Ratings officiels issus des tables de Course Handicap fournies : Holzhäusern/Zugersee 2019 (Blancs CR 71.9/Slope 133), Bern-Moossee 2026 (CR 73.5/Slope 132), Signal de Bougy hommes (CR 68.4/Slope 123), Oberkirch 18 Panorama (Blancs CR 71.8/Par 71/Slope 139). Les départs Jaunes/Bleus/Rouges existent aussi dans ces tables.
- Signal de Bougy : par, SI et distances (départ Blancs, 5433 m) issus de la carte de score officielle fournie ; totaux Out 2620 / In 2813 vérifiés.
- Moossee Bern 18 : SI et distances (départ 6283 m) issus de la carte Strokesaver 2026 fournie ; sous-totaux Aller 3101 / Retour 3182 vérifiés. Le SI 2026 diffère de la version précédente (trous 3, 8, 10, 12, 14, 16, 17 modifiés).
- Oberkirch 18 Panorama : pars, SI et distances (départ Blancs 5904 m) issus de la carte officielle fournie ; sous-totaux 2901 / 3003 vérifiés, SI aller = impairs / retour = pairs complet.
- Domaine Impérial : pars, SI et distances (départ Blancs 6217 m) issus de la carte officielle fournie ; totaux des 5 départs vérifiés (Noir 6307, Blanc 6217, Jaune 5890, Bleu 5476, Rouge 4960). Ratings officiels (table Course Handicap Stand 11.04.26) : Weiss 73.2/132, Gelb 71.5/131, Blau 69.6/129, Rot 66.8/127 — le départ Noir (6307 m) n'y figure pas.
- Vuissens : pars, SI et distances (départ Blancs 6150 m, CR 72.4/Slope 133) issus de la carte officielle fournie ; totaux des 4 départs vérifiés (6150/5651/5212/4791). Nom du départ (« Blancs ») supposé — non imprimé sur la carte.
- UGolf des Trois Vallons : parcours 9 trous homologué joué 2× (carte 18 trous fournie). Départ Repère 1 (2829 m ×2 = 5658 m, CR 71.6/Slope 143, sous-total vérifié). SI aller = impairs / retour = pairs.
- Bossey : CR/Slope corrigés d'après la carte officielle fournie (départ 1 : 71.6/140, hypothèse départ 1 = Blancs ; l'ancienne valeur 72.2/135 venait d'annuaires en ligne). Par et SI confirmés identiques sur la carte.
- Réserves de données : Les Brocards (par, distances, CR/Slope mais SI par trou non publié) ; distances Otelfingen/Moossee/Waldkirch/Holzhäusern converties des yards (× 0,9144) sauf Moossee (carte 2026 officielle). Les données manquantes pourront être complétées avec les cartulaires fournis.
- Trois Vallons : le total Repère 4 imprimé sur la carte (5108 m) ne correspond pas à la somme des valeurs trou par trou (2301 m ×2) ; seul le Repère 1 (vérifié) est intégré.

### Fonctionnalités premières
- **Enregistrer ses cartes de score** — assistant en 3 étapes : parcours (4 parcours de démo dont un 9 trous), format (**amical, compétition, match-play**), puis saisie trou par trou avec steppers +/− et calcul **Stableford en direct** (points, brut, vs par). En match-play, on peut saisir aussi le score de l'adversaire : le résultat du match (« Victoire 3 up »…) est calculé automatiquement.
- **Statistiques** — parties jouées, score moyen vs par, moyenne Stableford, record, graphique des 8 dernières parties, répartition par parcours, historique complet.
- **Ajouter / trouver des amis** — recherche, liste d'amis, suggestions.
- **Demande de partie** — invitation à un ami (parcours, date/heure, message), suivi des prochaines parties et des demandes envoyées.

### Fonctionnalités secondaires
- **Diffuser ses performances** — chaque partie enregistrée est publiée dans le **fil d'actualité** chronologique.
- **Interactions** — réactions (👏 🔥 ⛳ 🎉 🤯) sur les publications.
- **Classement** — système de points Pitcher : compétition = points Stableford · amical = 1 pt · match-play gagné = 3 pts, avec podium.
- **Défis** — défier un ami en match-play, accepter/refuser, défi clôturé automatiquement à l'enregistrement du score.
- **Notifications** — demandes de partie, défis, réactions et scores des amis, avec badge non-lus.
- **Profil** — nom, index de jeu, historique, réglages.

## 🧱 Technique

- **HTML / CSS / JavaScript vanilla** — zéro dépendance, zéro build.
- Données de **démonstration** incluses (joueurs, parties, fil, défis) + **persistance localStorage**.
- Bouton « Réinitialiser les données de démonstration » dans le Profil.
- Design mobile-first (responsive), palette vert golf, penseé pour évoluer vers une app iOS/Android.

```
pitcher-golf/
├── index.html        # Structure & navigation
├── css/styles.css    # Design system (cartes, segments, steppers, modales…)
└── js/
    ├── data.js       # Données de démo + persistance (session, parcours perso)
    ├── logic.js      # Stableford, match-play, stats, classement
    └── app.js        # Vues, navigation, interactions (auth, wizard, parcours)
```

## 🔮 Suites prévues (hors périmètre MVP)

Version premium (réductions greenfee chez les golfs partenaires), parrainage, comptes multi-utilisateurs réels et backend, notifications push, profils enseignants, version iOS/Android.
