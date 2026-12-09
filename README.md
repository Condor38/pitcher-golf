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
- **17 parcours réels pré-intégrés** (Rhône-Alpes & Suisse, dont les 6 golf parcs Migros) avec données officielles : **par et handicap (SI) de chaque trou, distances (m), CR et Slope** :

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
| Golf & Country Club de Bossey | Bogève, Haute-Savoie 🇫🇷 | 71 | 72.2 / 135 |
| Golfpark Otelfingen — Lägern | Otelfingen, Zurich 🇨🇭 | 72 | 73.3 / 133 |
| Golfpark Moossee — Bern 18 | Moosseedorf, Berne 🇨🇭 | 72 | 73.5 / 132 |
| Golfpark Holzhäusern — Zugersee | Holzhäusern, Zoug 🇨🇭 | 72 | 71.9 / 133 |
| Golfpark Waldkirch — Orange | Waldkirch, Saint-Gall 🇨🇭 | 71 | 70.9 / 133 |
| Golfparc Signal de Bougy | Bougy-Villars, Vaud 🇨🇭 | 70 | 68.4 / 123 |
| Golfpark Oberkirch — Campus | Oberkirch, Lucerne 🇨🇭 | 32 (9 t) | — |

- La carte de score affiche pour chaque trou : **par, handicap de trou, distance et coups reçus** (répartition EGA selon le SI)
- **Ajouter un parcours** : nom, ville/région, 9 ou 18 trous, **par de chaque trou modifiable** avec par total calculé en direct
- Les parcours ajoutés sont disponibles partout (nouvelle partie, invitations, défis) et gérables dans **Profil → Mes parcours**
- Sources : sites officiels des clubs et cartes de score officielles Migros (PDF), souslepar.com, flyawaygolf.com, offcourse.co, allsquaregolf.com, provisualizer.com, golfclub-oberkirch.ch, golfify.io, 1golf.eu
- Ratings officiels issus des tables de Course Handicap fournies : Holzhäusern/Zugersee 2019 (Blancs CR 71.9/Slope 133), Bern-Moossee 2026 (CR 73.5/Slope 132), Signal de Bougy hommes (CR 68.4/Slope 123). Les départs Jaunes/Bleus/Rouges existent aussi dans ces tables.
- Signal de Bougy : par, SI et distances (départ Blancs, 5433 m) issus de la carte de score officielle fournie ; totaux Out 2620 / In 2813 vérifiés.
- Golfpark Oberkirch — 18 Panorama : ratings officiels connus (hommes Blancs CR 71.8 / Par 71 / Slope 139) mais données trou par trou pas encore intégrées ; seul le Campus 9 trous est jouable, départ Jaunes.
- Réserves de données : Les Brocards (par, distances, CR/Slope mais SI par trou non publié) ; distances Otelfingen/Moossee/Waldkirch/Holzhäusern converties des yards (× 0,9144). Les données manquantes pourront être complétées avec les cartulaires fournis.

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
