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
- **6 parcours réels pré-intégrés** (Rhône-Alpes & Suisse) avec données officielles : **par et handicap (SI) de chaque trou, distances (m) du départ Blancs, CR et Slope** :

| Parcours | Lieu | Par | CR / Slope |
|---|---|---|---|
| Golf Club de Genève | Vandœuvres, Suisse 🇨🇭 | 72 | 72.9 / 132 |
| Golf Club de Lausanne | Lausanne, Suisse 🇨🇭 | 72 | 73.5 / 143 |
| Crans-sur-Sierre — Sev. Ballesteros | Crans-Montana, Suisse 🇨🇭 | 71 | 72.2 / 140 |
| Golf Domaine de Divonne | Divonne-les-Bains, Ain 🇫🇷 | 72 | 71.7 / 131 |
| Evian Resort — Champions Course | Évian-les-Bains, Haute-Savoie 🇫🇷 | 72 | 71.8 / 145 |
| Golf Club de Chamonix | Les Praz, Haute-Savoie 🇫🇷 | 72 | 71.4 / 125 |

- La carte de score affiche pour chaque trou : **par, handicap de trou, distance et coups reçus** (répartition EGA selon le SI)
- **Ajouter un parcours** : nom, ville/région, 9 ou 18 trous, **par de chaque trou modifiable** avec par total calculé en direct
- Les parcours ajoutés sont disponibles partout (nouvelle partie, invitations, défis) et gérables dans **Profil → Mes parcours**
- Sources : sites officiels des clubs, golfify.io, 1golf.eu, tableau slope officiel de Crans-sur-Sierre (distances arrondies yards → mètres pour Crans)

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
