# ⛳ Pitcher Golf

Application web communautaire de golf — **version de base (MVP)** issue du business plan Pitcher.
Le cœur de l'app : **le jeu** — enregistrement des cartes de score, statistiques, amis, défis et partage des performances.

## 🚀 Lancer l'application

Aucune installation ni build nécessaire :

1. Télécharger / cloner le projet
2. Ouvrir `index.html` dans un navigateur (Chrome, Safari, Firefox, Edge)

> Astuce mobile : ouvrir l'URL puis « Ajouter à l'écran d'accueil » pour une expérience plein écran.

## ✨ Fonctionnalités (périmètre « versions de base » du business plan)

### Navigation (thème golf)
| Onglet | Rôle |
|---|---|
| **⛳ Club-House** | Accueil : fil d'actualité, communauté, prochaines parties |
| **📇 Carnet** | Onglets **Cartes** (toutes tes cartes de score), **Classement** (classement général + sélecteur de championnat) et **Statistiques** (centre de performance) |
| **⚪ Départ** | Lancer une nouvelle partie (assistant 3 étapes) |
| **👥 Partenaires** | Amis, invitations, défis — touche un partenaire pour voir son profil ; **🎓 Suivi de mon pro** dès l'en-tête (désigner les pros de confiance) et **dossiers élèves** pour les pros |
| **🏆 Groupes** | **Groupes** (logo, admins, membres, calendrier, documents, pronostiqueurs) et **Classements** de championnats (sélecteur, évolution compétition par compétition) — le Carnet n'affiche plus de doublon Classement |
| **🔒 Vestiaire** | **5 domaines en un geste** via tuiles : 👤 Mon profil · 🏆 Récompenses · ⛳ Parcours · 🎒 Mon sac · ⚙️ Réglages — un domaine par écran, pas de long défilement (le suivi du pro vit dans Partenaires) |

Barre inférieure avec **icônes originales dessinées en SVG** (club-house avec drapeau, balle sur tee, carte de score, golfeur, vestiaire) + **cloche de notifications** avec badge non-lus. La **barre de menu est ancrée en bas de l'écran sur toutes les pages** : le contenu défile à l'intérieur de la vue, la navigation (et l'en-tête) restent toujours accessibles.

### 🧭 Ergonomie : fini les longues pages
- **Vestiaire par domaines** : cinq tuiles mènent chacune à un écran court (profil, récompenses, parcours, sac, réglages) — le **Suivi du Pro** est accessible dès l'en-tête de l'onglet Partenaires (bouton dédié, plus de doublon dans le Vestiaire).
- **Navigation de section** : dans le Club-House (⏳ En attente · 📊 Pronostics · 📰 Fil), l'Armoire à trophées (Mérites, Légendes, Grandes, Cinéma, Communauté, Voyage, Générations, Index) et la Progression du Carnet (📊 Golfique · 📉 Saisons · ⛳ Fairways & GIR · 📅 Mois & saisons · 🏅 Personnel · 🏌 Club & objectifs), une rangée de puces saute directement à la section voulue (défilement doux).
- **Récompenses centralisées** : l'onglet 🏆 Récompenses du Vestiaire réunit les mérites, les **Légendes & Grandes Légendes du Golf (une seule carte groupée)**, le Cinéma & Jeux vidéo, les badges communautaires et le parrainage.
- **Progression dans le Carnet** : la section Progression (Mes statistiques golfiques, Comparer mes saisons, collections Fairways/GIR, badges mensuels et saisonniers) vit désormais dans **Carnet → Statistiques → Ma progression**.
- **Niveau & XP en tête de Mon profil** : le bloc ⭐ Niveau & XP (niveau, barre, journal) est affiché juste sous le bouton de modification du profil.

### Connexion
- **Écran d'accueil avec inscription** : nom, prénom, adresse e-mail, pseudo, mot de passe (stocké haché en local — pas de backend en V1)
- **Connexion** par pseudo ou e-mail, déconnexion, session persistante
- **Mode démonstration** pour explorer l'app avec des données d'exemple sans créer de compte
- La création d'un compte part d'un historique vierge tout en gardant la communauté de démonstration

### Parcours
- **★ Favoris** — marque tes parcours préférés d'une étoile (assistant de partie et Vestiaire → Mes parcours) : ils remontent en tête de liste et un filtre « ★ Favoris » les affiche seuls. Choix conservé d'une session à l'autre.
- **22 parcours réels pré-intégrés** (Rhône-Alpes & Suisse, dont les 6 golf parcs Migros) avec données officielles : **par et handicap (SI) de chaque trou, distances (m), CR et Slope** :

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
| Golf Club La Côte — Signal de Bougy (Jaunes) | Bougy-Villars, Vaud 🇨🇭 | 70 | 68.4 / 123 |
| Golfpark Oberkirch — Campus | Oberkirch, Lucerne 🇨🇭 | 32 (9 t) | — |
| Golfpark Oberkirch — 18 trous Panorama | Oberkirch, Lucerne 🇨🇭 | 71 | 71.8 / 139 |
| Domaine Impérial | Anières, Genève 🇨🇭 | 72 | 73.2 / 132 |
| Golf de Vuissens | Vuissens, Fribourg/Vaud 🇨🇭 | 72 | 72.4 / 133 |
| UGolf des Trois Vallons | L'Isle-d'Abeau, Isère 🇫🇷 (9 t ×2) | 72 | 71.6 / 143 |

- La carte de score affiche pour chaque trou : **par, handicap de trou, distance et coups reçus** (répartition EGA selon le SI)
- **🔍 Recherche de parcours** : dans Vestiaire → Parcours, une barre de recherche filtre les parcours par nom, ville ou pays ; les favoris restent gérables d'un clic (★) dans les résultats.
- **✏️ Gestion des fiches de parcours** : les **administrateurs** modifient une fiche (nom, ville, départ, CR, Slope, par/SI/distances de chaque trou) ; les modifications s'appliquent à la **fiche de référence** sans jamais altérer les cartes de score déjà enregistrées. Chaque utilisateur peut **soumettre une demande de correction** (📝) : caractéristique concernée, trou éventuel, valeur erronée, correction proposée et commentaire ; l'administrateur **accepte ou refuse** chaque demande (notification à l'auteur, suivi du statut dans l'onglet Parcours).
- **Fusion des doublons Signal de Bougy** : l'ancienne fiche « Golfparc Signal de Bougy » a été fusionnée avec « Golf Club La Côte — Signal de Bougy » ; une migration automatique et idempotente remappe cartes, favoris et trous en un existants — aucun historique perdu.
- **Ajouter un parcours** : formulaire simple et complet — nom, ville/région, pays, 9 ou 18 trous, **par de chaque trou modifiable** avec par total calculé en direct, **Course Rating (CR)**, **Slope** et **SI de chaque trou** (facultatifs, validés : chaque SI utilisé une seule fois). Le CR accepte la virgule française (71,2 ou 71.2).
- Les parcours ajoutés sont disponibles partout (nouvelle partie, invitations, défis) et gérables dans **Vestiaire → Mes parcours**
- Sources : sites officiels des clubs et cartes de score officielles Migros (PDF), souslepar.com, flyawaygolf.com, offcourse.co, allsquaregolf.com, provisualizer.com, golfclub-oberkirch.ch, golfify.io, 1golf.eu
- Ratings officiels issus des tables de Course Handicap fournies : Holzhäusern/Zugersee 2019 (Blancs CR 71.9/Slope 133), Bern-Moossee 2026 (CR 73.5/Slope 132), Signal de Bougy hommes (CR 68.4/Slope 123), Oberkirch 18 Panorama (Blancs CR 71.8/Par 71/Slope 139). Les départs Jaunes/Bleus/Rouges existent aussi dans ces tables.
- Signal de Bougy : par, SI et distances (départ Blancs, 5433 m) issus de la carte de score officielle fournie ; totaux Out 2620 / In 2813 vérifiés.
- Golf Club La Côte (Signal de Bougy, départ Jaunes 5481 m, CR 68.4/Slope 123) : pars, SI et distances issus des cartes du Championnat du Club 2026 fournies (distances du départ Jaunes, trou 9 : 308 m) ; SI vérifié = permutation 1-18.
- Moossee Bern 18 : SI et distances (départ 6283 m) issus de la carte Strokesaver 2026 fournie ; sous-totaux Aller 3101 / Retour 3182 vérifiés. Le SI 2026 diffère de la version précédente (trous 3, 8, 10, 12, 14, 16, 17 modifiés).
- Oberkirch 18 Panorama : pars, SI et distances (départ Blancs 5904 m) issus de la carte officielle fournie ; sous-totaux 2901 / 3003 vérifiés, SI aller = impairs / retour = pairs complet.
- Domaine Impérial : pars, SI et distances (départ Blancs 6217 m) issus de la carte officielle fournie ; totaux des 5 départs vérifiés (Noir 6307, Blanc 6217, Jaune 5890, Bleu 5476, Rouge 4960). Ratings officiels (table Course Handicap Stand 11.04.26) : Weiss 73.2/132, Gelb 71.5/131, Blau 69.6/129, Rot 66.8/127 — le départ Noir (6307 m) n'y figure pas.
- Vuissens : pars, SI et distances (départ Blancs 6150 m, CR 72.4/Slope 133) issus de la carte officielle fournie ; totaux des 4 départs vérifiés (6150/5651/5212/4791). Nom du départ (« Blancs ») supposé — non imprimé sur la carte.
- UGolf des Trois Vallons : parcours 9 trous homologué joué 2× (carte 18 trous fournie). Départ Repère 1 (2829 m ×2 = 5658 m, CR 71.6/Slope 143, sous-total vérifié). SI aller = impairs / retour = pairs.
- Bossey : CR/Slope corrigés d'après la carte officielle fournie (départ 1 : 71.6/140, hypothèse départ 1 = Blancs ; l'ancienne valeur 72.2/135 venait d'annuaires en ligne). Par et SI confirmés identiques sur la carte.
- Réserves de données : Les Brocards (par, distances, CR/Slope mais SI par trou non publié) ; distances Otelfingen/Moossee/Waldkirch/Holzhäusern converties des yards (× 0,9144) sauf Moossee (carte 2026 officielle). Les données manquantes pourront être complétées avec les cartulaires fournis.
- Trois Vallons : le total Repère 4 imprimé sur la carte (5108 m) ne correspond pas à la somme des valeurs trou par trou (2301 m ×2) ; seul le Repère 1 (vérifié) est intégré.

### Cartes réelles enregistrées

- **Championnat du Club 2026 — Golf Club La Côte (Signal de Bougy)** : les deux tours du championnat sont enregistrés comme parties réelles en compétition, reconstitués trou par trou depuis les cartes de score photographiées et les résumés officiels de l'application de la fédération (CR 68.4, Slope 123, Course Hcp 4, PCC 0). **Tour 1 (12.09.2026)** : 86 coups — Score Brut Ajusté 86, 24 points Stableford réels (Aller 40 coups / 15 pts, Retour 46 / 9). **Tour 2 (13.09.2026)** : 72 coups — SBA 72, 38 points réels (36/19 et 36/19), dont un birdie au trou 4 (2) et un double bogey au 6. Différentiels officiels : 16.2 puis 3.3, index passé de 5.2 à 4.7. Les cartes sont ajoutées aussi bien dans les données de démonstration que via une migration automatique et idempotente pour les états existants (aucun doublon au rechargement). Dans la démo locale, les points Stableford affichés sont recalculés avec l'index du profil de démonstration (l'application fonctionne sans backend) ; les coups bruts 86 et 72 sont préservés tels quels.

### Fonctionnalités premières
- **Nommer et renommer ses parties** — à l'étape 2 de l'assistant, un champ **« Nom de la partie »** (optionnel) permet de personnaliser chaque partie (« Sortie du club », « Défi du dimanche »…) ; le nom remplace le parcours dans l'historique, le détail et le fil d'actualité, et chaque partie peut être **renommer à tout moment** depuis son détail (bouton « ✏️ Renommer »).
- **Départ en deux catégories** — l'étape 2 de l'assistant propose désormais deux grandes catégories : **Carte individuelle** (formats **Amical**, **Compétition** et **Double Bogey Net**, pour tes statistiques personnelles) et **Multijoueur** (formats **Partie amicale**, **Match-play**, **La chouette**, **Le Loup**, **Le Lapin** 🐇, **Skin Game** 🪙, **Banquier** 🏦 et **Shamble** ⛳). La catégorie par défaut reprend le format choisi dans le Vestiaire.
- **Explication des formules au clic** — dans l'assistant (étape 2), dès qu'on sélectionne un format de jeu, une **description brève et précise s'affiche juste sous les icônes** : principe de la formule, barème de points et condition de victoire. Idéal pour s'informer quand on ne connaît pas la formule (chouette 4-2-0, skins qui se reportent, banquier et sa réserve, shamble et ses N meilleurs scores…).
- **Assistant ergonomique** — à l'étape 1, la sélection d'un parcours se fait via un **petit carré à drapeau de golf** (fond vert quand sélectionné) et le bandeau **« Parcours sélectionné › Continuer »** reste **toujours visible** (position collante en bas de l'écran) pendant qu'on fait défiler la liste. À l'étape 2 multijoueur, la **formule** (simple / foursome / 4 balles) et le **type de comptage** (brut ou net · coups reçus) se choisissent **avant** la sélection des joueurs (adversaire, partenaires).
- **Multijoueur : l'invitation d'abord, la carte ensuite** — pour **toutes les parties multijoueurs** (amicale, match-play, chouette, Le Loup), le parcours de l'assistant se termine à l'étape 2 : format, date, nom (optionnel), partenaires… puis un bouton **« 📨 Envoyer l'invitation »**. Les partenaires reçoivent une **notification d'invitation** (et un rappel automatique la veille à 19h). La partie est créée **sans carte de score**, marquée **« à venir »** dans le carnet ; aucun choix de saisie n'est imposé à l'invitation. **Au moment de ton choix** — le jour de la partie ou après — ouvre la partie planifiée et appuie sur **« ✍️ Rentrer la carte »** : la saisie habituelle s'ouvre avec le format, les partenaires et la configuration (comptage brut/net, coups reçus) déjà pré-remplis. La carte vient alors compléter la même partie (pour le match-play, choix entre carte trou par trou ou **résultat final seulement** type « 3&2 »).
- **La chouette 🦊** — partie à **3 joueurs**, **6 points en jeu à chaque trou** selon les scores (les croix comptent comme le pire score) : **scores différents → 4-2-0** · **deux ex æquo → 3-3-0** (ou 4-1-1 s'ils sont aux pires scores) · **triple égalité → 2-2-2**. Trois **onglets de carte** (Moi / joueur 1 / joueur 2) avec le pavé habituel pour saisir chaque carte, une **pastille live** avec le classement en points (« Tu mènes 24 pts · Léa 18 · Tom 12 »), une **ligne Formule** dans la grille (cumul de tes points trou par trou) et la **bannière de victoire** au classement final — enregistrée dans l'historique et le fil (« Michel gagne la chouette (38 pts) »).
- **Le Loup 🐺** — partie à **4 joueurs** : **le loup tourne à chaque trou** (trou 1 = joueur 1, trou 2 = joueur 2, etc.), il observe les mises en jeu puis **choisit un partenaire pour le trou** ou joue **seul contre les 3**. Un bloc « 🐺 Loup du trou » au-dessus de la grille permet de saisir la décision trou par trou (partenaire / Seul 3 pts / **Seul doublé 4 pts** s'il l'annonce avant les départs). Comptage : **2 contre 2 → 2 pts pour chaque joueur du camp gagnant, 1 pt aux adversaires** · **solo → 3 pts s'il gagne, 1 pt à chacun des 3 s'il perd** · **aveugle (annoncé avant les départs) → 4 pts, ou 1 pt à chacun des 3 s'il perd** · **égalité → personne ne marque**. Option **Net · coups rendus** pour équilibrer les niveaux (les coups reçus de chaque joueur, selon ses boules de départ, sont répartis sur les trous selon l'index de difficulté). 4 **onglets de carte** et 3 lignes co-joueurs sur le pavé, pastille live à 4 classements, ligne Formule et bannière de victoire finale.
- **Le Lapin 🐇** — à chaque trou, **1 point par adversaire strictement battu** (score net), lapin remis en jeu à chaque départ : à 4 joueurs, seul en tête = 3 pts, deux ex æquo = 2 pts chacun, trois = 1 pt, quatre = 0. Comptage **Brut ou Net** au choix, onglets de carte par joueur, pastille live, ligne Formule et classement final (le total le plus élevé gagne, ex æquo conservés).
- **Skin Game 🪙** — **un skin en jeu à chaque trou**, remporté seulement avec le meilleur score **en solo** ; en cas d'égalité, le skin **se reporte et grossit** au trou suivant (égalités aux trous 1 et 2 puis victoire au trou 3 = 3 skins). **Paramètre verrouillé avant le départ** : clôture des skins non remportés — **non attribués** ou **partagés** entre tous les participants. La grille affiche la valeur cumulée de tes skins, le détail récapitule reports et trous gagnés.
- **Banquier / Blackjack 🏦** — à **3 ou 4 joueurs**, la banque tourne : chaque attaquant affronte le banquier en net, **mise de base 1 pt** (doublable avant le trou via les chips **×2**, jamais au-delà du solde). Attaquant meilleur → il gagne sa mise ; banquier meilleur → il encaisse ; **égalité → mise annulée**. **Réserve initiale identique (100 pts par défaut, minimum 10)** et **premier banquier** fixés avant le départ ; la banque change de main quand un attaquant la bat avec le meilleur score du trou. **Solde jamais négatif**, classement au **solde final**, et l'historique conserve mises, duels et changements de banquier.
- **Shamble ⛳** — en équipe de **2 à 4** : tous jouent leur départ, l'équipe garde le meilleur, puis chacun termine sa propre balle. **Paramètres verrouillés avant le départ** : nombre de **meilleurs scores retenus par trou (1 à 4**, sans dépasser le nombre de joueurs) et comptage **Brut ou Net**. Total d'équipe affiché en direct (ligne Formule) et bannière du total final ; les scores individuels restent conservés séparément.
- **Double Bogey Net 📏 (carte individuelle)** — score retenu par trou **plafonné au double bogey net** (par + 2 + coups reçus du trou) ; un score très haut ou une croix (X) compte au plafond. Le détail affiche le **total ajusté** à côté du **brut conservé**, avec le nombre de trous plafonnés — le classement se fait au total ajusté, le plus faible gagne.
- **Demandes de parties envoyées visibles d'emblée** — sur le Club-House, les **demandes de parties envoyées encore sans réponse** s'affichent dans la section « En attente », **juste en dessous des statistiques (Index · Parties · Classement)** et **juste au-dessus du fil d'actualité** : destinataire, parcours, date et mention « en attente de réponse » dès l'ouverture de l'application.
- **Enregistrer ses cartes de score** — assistant en 3 étapes : parcours, format (voir catégories ci-dessus), puis une **grille de score façon carte officielle** en 3 lignes (Score / GIR / Putts) avec une **couleur unique par trou** (lisibilité maximale, chaque trou du même bloc sur le même fond) : on tape un trou puis on saisit son score brut au **pavé numérique** (touches 1-9, 10, remise au par, gros boutons +/−) avec passage automatique au trou suivant. **Clavier physique accepté** : chiffres = score, P = par, G = GIR, T = putts, ←/→ = navigation. Ligne GIR 3 états (auto calculé avec les putts / ✓ / ✗), ligne putts, onglets Score | Putts dans le pavé. **Croix (X)** : un trou non terminé (pick-up) se saisit avec la touche **X** du pavé (ou au clavier) — il vaut 0 point Stableford et compte comme un **double bogey net**. Calcul **Stableford en direct** (points, brut, vs par, putts, GIR) dans une barre de score permanente (un espace réservé permet de scroller le dernier trou au-dessus de la barre). À l'étape 1, une **barre de confirmation fixe** (ancrée au bas de l'écran, au-dessus de la navigation) affiche en permanence le parcours sélectionné et permet de continuer sans scroller toute la liste ; un espace réservé garantit que le **dernier parcours de la liste reste entièrement visible**. En match-play, on peut saisir aussi le score de l'adversaire avec **deux cartes à onglets** (« Ma carte » / « Carte adversaire ») : l'onglet adverse réutilise la même grille et le même pavé pour marquer l'adversaire sans risque de confusion. La **ligne Match** de la grille affiche le **score du match cumulé à chaque trou** (+1, −2, E…) en gros, vert (trous gagnés) / rouge (perdus) / gris (égalité), complétée par des **marqueurs trou par trou** (▲ gagné / ▼ perdu / • partagé) ; une **pastille live** résume le statut pendant la saisie sous la forme du **résultat général du match** : « Tu gagnes 5&4 », « Pierre gagne 2 up », « À égalité » (provisoire, trous non saisis comptés égaux). La **notation golf officielle** est utilisée partout (saisie, historique, détail, fil d'actualité) : le premier chiffre est l'écart final, le second le nombre de trous restants (« Hervy gagne 5&4 » = 5 up avec 4 trous à jouer), « 1 up » / « 2 up » quand le match se décide au dernier trou, « Égalité » pour un match nul. **Quand la victoire est acquise mathématiquement, plus besoin de noter les trous restants** : une **bannière de victoire festive** s'affiche (🏆, score en gros type « 4&3 », confettis animés) avec le **trou de la victoire mis en valeur dans la grille** (n° du trou en gros sur fond doré) — inutile d'aller jusqu'au 18e, tu peux valider la carte tout de suite. Même bannière dans le détail des cartes enregistrées.
- **Match-play : résultat final seulement** — à la saisie de la carte (bouton « ✍️ Rentrer la carte » d'une partie invitée, ou carte individuelle), deux options de saisie : **« Carte trou par trou »** (grille complète) ou **« Résultat final seulement »** : vainqueur (moi / adversaire / égalité) + score en **notation golf** (« 3&2 », « 2 up »…, avec explication de la notation affichée). Idéal pour noter juste « victoire de Michel sur Robert 3&2 » : la partie est enregistrée sans carte, publiée dans le fil et visible dans le détail avec la bannière de victoire.
- **Résultats : score brut en premier** — sur le fil d'actualité (et partout ailleurs), le **score brut** (ou brut ajusté en cas de croix) est toujours affiché **en premier**, avec les points Stableford juste à côté.
- **Résultats : score brut ajusté** — dès qu'une carte contient une croix (X), tous les résultats (liste des cartes, détail, fil d'actualité) affichent le **score brut ajusté** (Stroke play : les trous non terminés comptent double bogey net) à la place du brut écrit.
- **Revoir et corriger une carte de score** — dans Carnet > Cartes, toucher une carte pour ouvrir le **détail trou par trou** : score et résultat vs par, points Stableford, putts, GIR (✓/✗), départ fairway (● / ◄ / ►), et le résumé de la partie (brut, points, putts, GIR %, fairways %, pénalités, bunkers, index au départ). Le bouton **« Modifier la carte »** rouvre la saisie complète (score, putts, GIR, bunkers, pénalités, adversaire, date) pour corriger une erreur.
- **Directions de green manqué en flèches** — dans la saisie détaillée, la ligne « Raté » affiche ↓ pour un green manqué **court**, ↑ pour **long**, ← gauche, → droite (le cycle et les calculs statistiques sont inchangés).
- **🐦 Bestiaire des scores** — chaque trou affiche une petite icône dessinée : oiseau pour le **birdie**, aigle pour l'**eagle**, albatros planant pour l'**albatros**, balle pour le **par**, petit fantôme pour le **bogey** et petit ogre pour le **double bogey ou plus** (légende dans le détail des cartes).
- **Saisie détaillée par trou** — putts et GIR sont directement dans la grille ; un interrupteur « Détails avancés par trou » ajoute le **départ fairway (touché / manqué gauche / manqué droite, par 4 et 5 uniquement), les coups de pénalité et les sorties de bunker**. Ces données alimentent automatiquement le centre de performance (sauvegardès dès qu'une donnée existe).
- **Statistiques** — voir « Centre de performance » ci-dessous.
- **Ajouter / trouver des amis** — recherche, liste d'amis, suggestions.
- **Demande de partie** — invitation à un ami (parcours, date/heure, message), suivi des prochaines parties et des demandes envoyées.

### 📊 Centre de performance (module statistiques)

**Deux familles de filtres clairement séparées** : en haut la zone **« Parties analysées »** (5/10/20 dernières, toutes, compétitions/amicales, sélection manuelle cochable qui remplace le filtre automatique — les cases restent cochées et la liste ne saute pas au début après un clic), puis la navigation **« Catégories statistiques »** (📊 Tableau · 📈 Évolution · 🏌️ Départ · 🚩 Approches · ⚪ Putting · 🛟 Scrambling · 🚧 Maîtrise · 🔍 Vue d'ensemble · ⚔️ Match play · 🚀 Ma progression). **Chaque graphique indique ses axes et ses unités** (coups, points, %, putts, parties) sous une ligne « Axe horizontal / Axe vertical ».

Le cœur analytique de l'app, organisé en **10 catégories + filtres**, calculé uniquement à partir des données réellement saisies (une donnée manquante n'est jamais comptée comme un échec ; un trou enregistré à 0 putt reste une vraie valeur).

- **Filtres dynamiques** : période (5 / 10 / 20 dernières parties, saison en cours, toutes), parcours, compétition/championnat, format (9 ou 18 trous), type de partie (amical, compétition, match-play) et **☑ sélection manuelle des parties** : une liste cochable (date, parcours, type, compétition/groupe, format, score brut Stroke Play, SBA, points) qui **remplace** le filtre 5/10/20 et se combine aux autres filtres ; boutons Tout sélectionner / Tout désélectionner / **Appliquer la sélection** / Réinitialiser, bandeau rappelant la sélection active. Tous les chiffres et graphiques se recalculent instantanément.
- **📊 Tableau** : la visualisation simplifiée — **filtre par année**, **recherche** (nom de la partie, parcours, ville) en complément des filtres, puis un **compilateur de graphiques** : on coche les indicateurs voulus et chaque statistique s'affiche sous la forme la plus lisible — **aires** (± par avec ligne de référence, points Stableford, GIR %, FIR %), **courbe** (putts), **camemberts** (répartition des trous, direction des départs) et **mind map « ⛳ Mon jeu »** (long jeu, approches, putting, scoring, scrambling). Nombre de parties compilées affiché. **Tous les choix passent à la ligne** (Mes graphiques, onglets de catégories, filtres, puces de section et choix de la carte de score) : plus aucun défilement horizontal masqué, chaque option est visible et sélectionnable d'un seul coup d'œil, sur mobile comme sur ordinateur.
- **📈 Évolution** : deux graphiques indépendants — **Score brut Stroke Play & Score Brut Ajusté (SBA)** (chaque trou du SBA plafonné au double bogey net : par + coups reçus + 2) et **Points Stableford** (moyenne, meilleur et dernier résultat, points colorés selon amical/compétition/match-play). Chaque point est **cliquable/touchable** : une **fiche de la partie** s'ouvre (date, parcours, type, compétition/groupe, format, brut, SBA, points) avec lien vers la carte complète. S'y rattachent la répartition des scores (birdies → doubles) et les moyennes par par 3/4/5.
- **🚩 Départ (FIR)** : **jauge semi-circulaire** en trois secteurs — ratés à gauche (rouge), fairways touchés (vert), ratés à droite (rouge) — avec pourcentages **et** nombres, plus la part des départs non renseignés en gris ; courbe d'évolution du FIR. Règles : **par 3 exclus**, seuls les départs renseignés comptent, une donnée manquante n'est jamais un fairway raté.
- **🟩 Approches (GIR)** : **diagramme en bâtons** à 5 catégories (GIR touchés, ratés courts, longs, gauche, droite) avec nombres et %, **représentation schématique du green vue du dessus** (drapeau au centre, zones court/long/gauche/droite), GIR par type de trou, courbe d'évolution. Les situations non renseignées sont exclues des calculs ; le nombre de situations analysées est affiché.
- **🏌️ Putting** : **camembert** de répartition 1 / 2 / 3 / 4+ putts par trou renseigné, indicateurs (total de putts, trous analysés, putts/trou, putts/partie), **trous à 0 putt** comptés uniquement lorsqu'ils sont explicitement enregistrés (jamais confondus avec une donnée manquante), putts sur les greens en régulation, courbe d'évolution.
- **🛟 Scrambling** : capacité à sauver le par — **scrambling global** (% de pars ou mieux après un green manqué, réussites / occasions analysées) et **scrambling après bunker** (indépendant : green manqué + bunker joué). Les situations incomplètes sont exclues du dénominateur ; message « Données insuffisantes » plutôt qu'un résultat trompeur.
- **🚧 Maîtrise du parcours** : **pénalités** (total, par partie, par 18 trous), **bunkers** (trous avec bunker joué, sorties totales — chaque coup depuis un bunker compte, moyenne par partie) et rappel putting. Tout suit les filtres actifs.
- **🔍 Vue d'ensemble** : parties, trous joués, score moyen vs par, écart moyen par trou, meilleure carte, moyenne Stableford — **jauges circulaires** GIR / FIR / par ou mieux, **histogramme de répartition des scores** (albatros → triple bogey), moyenne par parcours, faits marquants (meilleure partie, record de birdies, meilleur putting, pénalités) et **strokes gained** simplifié.
- **Ma progression** : courbes d'évolution (score vs par, putts, GIR, FIR, birdies, doubles, index au départ de chaque partie), **analyse automatique** en phrases générées à partir des données réelles (ex. « Ton putting progresse : tu as gagné 0,8 putt par parcours »), et **aperçu de comparaison avec le circuit pro** (moyenne / top 50 / top 10 préconfigurés).- **Match play (le duel)** : uniquement les statistiques liées au duel — **matchs joués / gagnés / perdus / nuls**, plus grande victoire (ex. « 5&4 »), victoire au 18e trou, match gagné après avoir été mené ou après avoir été à égalité ; et en **performances décisives** : match gagné au dernier trou, gagné en étant **Dormie**, plus grande remontée (écart comblé) et plus grand nombre de trous gagnés sur un match. (Les victoires en prolongation attendent la saisie de trous d'appoint.)
- **Records & notifications** : à chaque partie enregistrée, les **records** (meilleure carte, record de birdies, premier eagle, trou en un, records de GIR/FIR, pars sauvés…) sont détectés automatiquement → **notification + publication dans le fil d'actualité** pour que les amis réagissent.
- **Mérites (badges)** : 13 récompenses calculées automatiquement (Baptême, Premier birdie, Chasseur d'aigles, Carte au par, Sniper du green, Main de velours…) affichées sur le profil, avec notification à chaque nouveau mérite débloqué.

### Fonctionnalités secondaires
- **Diffuser ses performances** — chaque partie enregistrée est publiée dans le **fil d'actualité** chronologique.
- **Interactions** — réactions (👏 🔥 ⛳ 🎉 🤯) sur les publications.
- **Classement** — système de points Pitcher : compétition = points Stableford · amical = 1 pt · match-play gagné = 3 pts, avec podium.
- **Groupes & championnats** (onglet **Groupes**) — crée un groupe, **invite tes partenaires** (notification + carte d'invitation Accepter/Refuser), **renomme le groupe**, quitte ou supprime le groupe. Dans un groupe, lance un **championnat** : les **cartes en compétition comptées** alimentent le **classement Brut** (total de coups) et le **classement Net** (coups reçus déduits selon l'index et le parcours), avec bascule Brut/Net et podium.
- **Gestion du groupe** — **logo** du groupe (JPEG/PNG/WebP, recadré en carré 200×200, pictogramme par défaut ⛳), **administrateurs nommés** par le créateur (badge « admin »), **retrait d'un membre** par les administrateurs (cartes, résultats et pronostics historiques toujours conservés), et **classement des pronostiqueurs** (points virtuels, choix toujours anonymes).
- **Championnats complets** — chaque championnat a ses **paramètres** : nom, description, format de jeu, dates, **parcours concernés**, **règlement**, **statut** (à organiser, inscriptions ouvertes, en cours, terminé, archivé). L'administrateur modifie tout (✏️ Modifier les paramètres) et change le statut en un toucher.
- **Inscriptions** — mode **ouvert à tous les membres** ou **sur invitation**, validation **automatique ou manuelle**, **dates d'ouverture/clôture**, **nombre maximal de participants**, **liste des inscrits avec statut** (inscrit / en attente / refusé), **désinscription possible jusqu'au début**. Réservé aux membres du groupe.
- **Tableau Match Play à élimination directe** — génération automatique (seizièmes → finale selon le nombre de participants), **tirage au sort** ou **têtes de série protégées**, **exemptions (byes)** automatiques qui qualifient sans compter comme des victoires, résultats classiques (**1 Up, 2&1, 3&2, 4&3… AS au play-off**), **propagation automatique** du vainqueur, **correction** d'un résultat avec mise à jour des tours suivants et **historique conservé**.
- **Foursome Match Play** — tableau par **équipes de deux** (une balle, coups alternés) : équipes composées par l'administrateur, un joueur ne peut être que dans une seule équipe, même moteur de tirage/exemptions/résultats. Les cartes et statistiques individuelles ne sont pas affectées.
- **Pronostics anonymes sur les matchs** — réutilise le système existant : un pronostic est créé pour chaque match du tableau (audience = membres du groupe, conflit d'intérêts exclu pour les joueurs du match). Avant la clôture, **chaque membre ne voit que son choix** (compteur total masqué, jamais de répartition par choix) ; après validation du résultat officiel : nombre de pronostics corrects/incorrects, **+10 points virtuels** (système séparé des XP), **recalcul automatique en cas de correction sans double attribution** (trace conservée). Aucun argent réel.
- **Calendrier du groupe** — événements (nom, date, heure, parcours, formule, description, **association à un championnat**) en **vue liste** ou **vue mois** (grille avec points sur les jours occupés, navigation mois précédent/suivant).
- **Documents** — **PDF, JPEG, PNG** joints au groupe, à un championnat ou à un événement, avec commentaire, remplacement et suppression ; vérification du **type réel du fichier** (signature %PDF / JPEG / PNG, pas seulement l'extension), limite de taille (400 Ko), consultation/téléchargement réservés aux membres.
- **Carte comptée dans un championnat** — à l'enregistrement d'une carte en compétition, un sélecteur « Compter dans un championnat (optionnel) » propose les championnats des groupes auxquels tu appartiens (affiché aussi à la modification d'une carte, en cas d'erreur ou de changement d'avis) ; la carte compte alors pour le classement. L'**administrateur du groupe** garde la main depuis le détail du championnat via « 🛠️ Gestion des cartes » : il voit toutes les cartes comptées (joueur, date, brut, net) et peut les **retirer (✕)** ou **ajouter (+ Compter)** n'importe quelle carte en compétition d'un membre — le joueur reçoit une notification 🏆. Les cartes ne sont jamais supprimées, seulement comptées ou retirées du championnat, et le classement Brut/Net se **recalcule automatiquement** à chaque changement (y compris après modification d'une carte).
- **Collection Légendes du Golf (30 badges)** — un badge par champion de l'histoire, attribué selon la caractéristique qui l'a rendu légendaire : L'Ours d'Or (Jack Nicklaus, 18 parties), Le Tigre (Tiger Woods, 15 birdies ou mieux), The Hawk (Ben Hogan, précision de fairways), Le Maître du Bunker (Gary Player, pars sauvés après bunker), Seve (pars sauvés après pénalité), L'Architecte (James Braid, parcours créés), Le Requin Blanc (1re place du classement entre amis), etc. Chaque badge est grisé tant qu'il n'est pas acquis, avec **infobulle au survol ou à l'appui** (joueur, années, pays, nombre de majeurs, condition) et une **fiche complète** dans une fenêtre. Les badges s'affichent dans l'**Armoire à trophées** (grille « Légendes du Golf (x/30) », juste avant les Grandes Légendes) et dans la **carte groupée « Légendes & Grandes Légendes » de l'onglet Récompenses** du Vestiaire ; ils alimentent aussi la progression et peuvent être affichés à côté du pseudo.
- **Collection Cinéma & Jeux vidéo (43 badges)** — trois familles de badges pop culture attribués selon l'esprit de chaque œuvre. Pour éviter tout souci de droits, les références aux marques et personnages sous licence ont été remplacées par des **univers originaux avec humour et clins d'œil** (« Le Sage au Grand Chapeau », « La Galaxie Lointaine », « Le Plombier Moustachu », « Agent 00Par », « Le Roi du Quiproquo », « Cours, Golfeur, cours ! »…) : les conditions de déblocage restent inchangées, seuls les noms et les univers évoluent — facilement renommables si un accord de licence est trouvé un jour :
  - **Cinéma international (22)** : 🧙 « Vous ne passerez pas ! » (un eagle + 3 birdies dans la même partie), « Que la Force du Par soit avec toi » (5 pars en 18 trous), L'Aventurier (20 parcours différents), Le Sorcier du Golf (3 birdies), Le T-Rex (un eagle), Le Capitaine (par ou mieux sur un trou avec pénalité), Retour vers le passé (rejouer un parcours laissé de côté depuis 5 ans ou plus), Agent 007 (7 pars), Menton d'acier (améliorer son score sur 3 parties de suite), L'Élu (index strictement inférieur à 10, définitif même si l'index remonte), La Double Vie (20 parties dans une saison), Cours, Golfeur, cours ! (100 parties), I Will Be Back (après 3 parties consécutives à moins de 30 points Stableford, réaliser une partie à plus de 36 points), Vers l'infini et au-delà (1 000 parties au total), L'Homme-araignée (birdie sans fairway ni green en régulation sur le trou), L'Armure de Fer (18 trous sans double bogey ni pire), Le Roi du Fairway (9 pars), 👺 L'Ogre qui fait peur (10 refus d'invitation — **les refus de défis et d'invitations sont désormais comptés automatiquement pour l'inviteur**), Chasseur de Bogeys (sans triple bogey ni pire), Seul au Parcours (100 parties en solo), Le Masque du Par (3 pars consécutifs après un départ en double bogey ou pire), 🎯 **Le Trou en Un** (un score de 1 sur un trou — confirmation demandée à l'enregistrement pour limiter les erreurs de saisie, chaque trou en un conservé dans un historique d'exploits consultable dans la fiche du badge) et Le Cauchemar du Green (une partie avec au moins 6 doubles bogeys ou pires).
  - **Cinéma français (7)** : Les Tontons du Fairway (match-play gagnés contre 10 adversaires différents), Jacquouille le Fairway (un nouveau parcours découvert), François Pignon (au moins 5 doubles bogeys dans une partie), Sur un malentendu… 🎿 (3 match-play perdus après avoir mené), « J'ai un dîner mercredi soir, T'es dispo ? » 🍽️ (eagle ou mieux), Le Gendarme du Green (5 parties dans une même semaine) et « Comment est votre swing ? » (70 % de fairways sur une partie).
  - **Jeux vidéo (14)** : La Triforce du Par (3 birdies sur 18 trous), ⭐ La Super Étoile (3 birdies consécutifs), 🍄 Le Champignon Vert (être 5 Up à un moment d'un match-play, même en perdant le match), Los Santos Golf Club (5 parcours), Diamant du Green (10 birdies cumulés), Explorateur du Green (10 parcours), Dernier Survivant (18 trous terminés avec au moins un triple bogey), Mission accomplie (terminer un objectif personnel créé dans « Mes objectifs »), Hadouken du Green (50 match-play joués), 🏎 Champignon Turbo (3 birdies sur les 3 derniers trous), 🏁 Pole Position (être n°1 d'un classement de l'app — classement entre amis ou l'une des 7 catégories), Tetris du Green (4 pars consécutifs), Maître Stratège (70 % de GIR sur 18 trous) et Maître Pokémon (jouer avec 30 partenaires différents).
  Comme les Légendes : badges grisés tant qu'ils ne sont pas acquis, **infobulle** (film / jeu + condition) au survol ou à l'appui, **fiche complète** au clic, grille « Cinéma & Jeux vidéo (x/43) » dans l'**Armoire à trophées** et carte dédiée du **Vestiaire**.
- **🎯 Le Trou en Un** — nouveau badge déclenché automatiquement dès qu'un score de 1 est saisi sur un trou (attribué une seule fois). Une **confirmation anti-erreur** est demandée à l'enregistrement de la carte avant validation, et **chaque trou en un est conservé** dans un historique d'exploits consultable dans la fiche du badge (date, parcours, trou).
- **💬 Ressenti de la partie** — à l'étape d'enregistrement (facultatif, une seule sélection), choisis ton humeur parmi 4 réponses humoristiques (« Aujourd'hui, le parcours m'a déroulé le tapis rouge ! », « Ça swingue comme jamais ! », « Un peu de golf, beaucoup de philosophie… », « J'aurais mieux fait de rester au club-house ! »). Affiché dans l'historique et **modifiable après coup** depuis le détail de la carte ; jamais pris en compte dans le score, les statistiques ou les badges — prêt pour une future rétrospective annuelle.
- Le badge **Le Trou du Temps** a été retiré du catalogue (plus d'attribution possible) ; les joueurs qui le possédaient conservent leur historique.
- **💎 Grandes Légendes du Golf (17 badges)** — la collection la plus prestigieuse, réservée aux **championnats de groupes réunissant au moins 15 participants** (cartes en compétition comptées). Quatre raretés avec badge visuel distinct (🔒 Rare · 🔴 Épique · 💎 Légendaire · ☠️ Mythique) : l'échelle va de « The King » (Arnold Palmer — gagner un championnat à 15+) à l'Ours d'Or (Nicklaus — 3 championnats gagnés), Le Tigre (2 victoires dont une en brut), Le Grand Chelem (1er en brut ET en net du même championnat), en passant par Seve, McIlroy, Gary Player, Tom Watson, Old Tom Morris, Hogan, Snead, Sarazen, Hagen, Vardon, Faldo, Nelson. Fiche détaillée au clic (biographie + condition) et légende des raretés affichée dans l'Armoire à trophées ; dans le Vestiaire, la collection est groupée avec les Légendes dans la carte « Légendes & Grandes Légendes » de l'onglet Récompenses.
- **🤝 Esprit de communauté (10 badges sociaux)** : Le Copain Universel (10 partenaires), L'Annuaire du Green (30), Le Charmeur de Foule (50), 🎩 **Le Gentilhomme** (homme jouant avec 10 partenaires féminines différentes), 🌚 **L'Ambassadrice** (femme jouant avec 10 partenaires masculins), Le Pont entre les Clubs (membres de 2 groupes), L'Organisateur en Chef (10 parties multijoueur organisées), Le Rassembleur (3 partenaires d'un coup), Les Nouveaux Visages (5 nouveaux partenaires en un mois), La Grande Tablée (25 amis).
- **📅 Dates spéciales (8 badges)** — attribués automatiquement selon la **date de la partie** : Le Golf sous le Sapin (Noël), La Résolution du 1er (1er janvier), 🎂 Birdie d'Anniversaire (jour de ton anniversaire — date de naissance renseignable dans le profil), L'Amour du Green (Saint-Valentin), Le Bouquet de Fairways (fête des Mères), Le Swing de Papa (fête des Pères), Vendredi 13 et Poisson d'Avril.
- **🏁 Grands volumes (5 badges)** — comptabilisent les **trous réellement joués** (parties terminées, sans compter deux fois un même trou) : Le Semi-Marathon (180 trous/mois), Le Marathonien (250/mois), La Saison Sans Fin (500/saison), Le Centurion (1 000/an) et Le Grand Traverse (2 000/an).
- **⛳ Formules amicales (8 badges)** — récompensent la participation et les victoires dans les formats de jeu : Première Chouette / La Chouette Royale, Premier Pas du Loup / Le Loup Alpha, L'Initiation Foursome / Le Duo d'Or, Quatre Balles Découvertes / La Meilleure Balle.
- **✈️ Grand voyageur (4 badges)** — Le Globe-Trotteur (3 pays), Le Passeport Vert (5), Le Grand Voyageur (10) et Le Tour du Monde en 18 Trous (20). Le pays est détecté par le drapeau dans le nom de la ville des parcours, et un champ **« Pays »** est disponible dans le formulaire d'ajout de parcours personnalisé (utilisé pour les badges voyageur).
- **🎯 Mes objectifs** (Carnet → Statistiques → Ma progression) — choisis parmi **15 objectifs suggérés** (1 partie/semaine, 36 trous/semaine, 100 trous/mois, une compétition par mois, 5 partenaires différents, 1 000 trous dans l'année, 3 pays différents…) ou crée le tien : nom, fréquence (hebdo/mensuelle/annuelle), quantité et catégorie suivie (parties, trous, compétitions, birdies, partenaires, nouveaux parcours, pays, matchs, ou compteur manuel avec bouton **+1**). Barre de progression, pourcentage, temps restant et statut (en cours / réussi / non atteint) ; à l'atteinte, les amis en sont informés.
- **🔔 Notifications sociales** — chaque badge, objectif atteint ou exploit est annoncé avec une **note humoristique du second degré** liée au badge (ex. « On a cherché la balle, on a trouvé un badge : « L'Ogre qui fait peur » 👹 débloqué ! »). Un réglage **« Exploits des amis »** dans le Vestiaire permet d'activer ou de désactiver ces notifications à tout moment.
- **Championnats à 10 classements** — au-delà du Brut et du Net : Birdies, Pars, Eagles, Régularité (écart-type des scores vs par, 2 cartes minimum), Fairways (FIR), Greens (GIR), Cartes terminées, et Progression (moyenne vs par du championnat comparée à la moyenne habituelle avant le championnat). Chaque classement affiche sa **note de règle explicative**, et la ligne « participants » indique si le **palier Grandes Légendes (15 joueurs)** est atteint.
- **Défis** — défier un ami en match-play, accepter/refuser, défi clôturé automatiquement à l'enregistrement du score.
- **Suivi de mon pro 🎓** — dans le Vestiaire, désigne un ou plusieurs **pros de confiance** (notification envoyée). Le pro retrouve ses élèves dans ses **Partenaires** : le **dossier élève** lui ouvre la totalité des cartes et statistiques (points/partie, fairways, greens, putts/trou, liste complète des cartes). Il peut laisser une **note générale** ou une **note sur chaque partie** (points forts, points à travailler, conseils) ; l'élève voit les notes sur son profil et dans le détail de chaque carte (« Note de mon pro »), et le pro peut supprimer ses propres notes.
- **Match-play net (coups rendus)** — au format match-play, choix du comptage **Brut** ou **Net**. En net, chaque joueur saisit manuellement son **nombre total de coups reçus** (prérempli selon son index et les boules de départ, via les tables CR / Slope du parcours) ; les totaux sont **répartis automatiquement sur les trous par ordre de difficulté (SI 1 → 18)**, puis un **pourcentage de différence** (ex. 50 % ou 75 %) entre le meilleur joueur et le moins bon est appliqué. Le nombre de coups rendus effectifs est affiché en direct à l'étape 2 ; en saisie comme dans le détail des cartes, la **ligne Reçus** de la grille montre **où sont répartis les coups rendus sur chaque trou** (+1, +2, ·), et la ligne Match, le statut live, le résultat du match, l'historique et le détail de la carte tiennent compte du net (libellé « (net) » + pourcentage appliqué).
- **Formules d'équipe en match-play** — chips **Simple / Foursome / 4 Balles** :
  - **Foursome** : 2 contre 2, une seule balle par équipe, coups alternés — coups reçus de chaque équipe = 50 % des coups reçus combinés (règle WHS), préremplis et modifiables ; **deux modes à choisir avant le départ** : **Match-play** (trou par trou) ou **Stroke Play** (le total de coups de l'équipe le plus faible gagne) ;
  - **Quatre balles meilleure balle** : chacun joue sa balle, la **meilleure balle nette** de chaque équipe compte par trou — sélection des partenaires (listes déroulantes), ligne **Part.** dans la grille + onglet dédié au pavé, ligne **Adv. 2** pour le partenaire adverse, coups reçus manuels pour les 4 joueurs ;
  - la pastille live (« Ton équipe gagne 2 up »…), la notation officielle (5&4), les marqueurs trou par trou, la sauvegarde et l'historique gèrent les deux formules.
- **Notifications** — demandes de partie, défis, réactions et scores des amis, avec badge non-lus.
- **Invitations & rappels de partie** — en multijoueur, l'inscription d'une **partie à venir** envoie automatiquement une **invitation** aux partenaires sélectionnés (notification « ✉️ Partie planifiée avec X · invitation envoyée ») ; un **rappel automatique est envoyé la veille de la partie à 19h00** (« ⏰ Rappel : ta partie à <parcours> est prévue demain »), une seule fois par partie (un interrupteur à l'étape 2 permet de désactiver l'invitation).
- **Profil** — **pseudonyme au choix**, **club résident** ou statut **golfeur itinérant**, date de naissance, index. Chaque **badge gagné peut être mis en avant** (★) : il s'affiche à côté de ton pseudo sur le fil d'actualité et les profils. Tous les mérites (gagnés et à débloquer) sont visibles dans le Vestiaire, et les mérites gagnés apparaissent sur les profils partenaires.
- **Ton évolution** — depuis la première partie : date, nombre de parties, ancienneté dans l'app et tendance vs par (début vs récent).
- **Anniversaires** — saisie de la date de naissance (jour/mois/année) ; une **notification personnalisée** est envoyée le jour J pour toi et tes partenaires, une seule fois par jour.
- **Badges fidélité & ancienneté** — Fidèle (10 parties), Pilier du club (25), Pilier confirmé (50), Centurion (100), « 1 an de golf ensemble » (anniversaire d'inscription), Old timer (2 ans d'ancienneté).
- **Strokes gained (simplifié)** — statistique pro qui compare chaque trou aux coups attendus d'un joueur de référence (scratch) : par 3 = 3,05 coups attendus, par 4 = 3,95, par 5 = 4,75. SG trou = attendu − coups réels (positif = coups gagnés sur le champ). Décliné en **Putting** (putts attendus : 1,85 sur un GIR, 2,45 sinon) et **Tee-to-green** — visible dans la vue d'ensemble du centre de performance.
- **Vestiaire** — nom, pseudo, index, club, mérites, mes parcours, réglages (notifications, **format de partie par défaut** amical / compétition / match-play, réinitialisation).

## 🏅 Gamification des profils (Progression)

Section « Progression » dans **Carnet → Statistiques → Ma progression**, avec 6 niveaux par collection : **Bois 🪵 → Fer ⚙️ → Bronze 🥉 → Argent 🥈 → Or 🥇 → Platine 💎**. Les badges sont **acquis définitivement** une fois obtenus.

**Tableau de bord « Mes statistiques golfiques »** — 4 temporalités (Partie / Mois / Saison / Année) : nombre de parties prises en compte, % de fairways et % de GIR en grand, et « Tes prochains badges » avec barre de progression vers le prochain palier de chaque collection.

**Barre de progression unique par collection** — les cartes « Les Maîtres du Fairway » et « Les Chirurgiens du Green » affichent désormais : les 6 paliers en aperçu (survoler/appuyer pour lire la condition), puis **une seule jauge** avec le palier actuel, le pourcentage atteint et le palier suivant (🎯 nom · seuil %), suivie d'une explication concrète du prochain palier : *« touche 4 fairways de plus sur 70 départs éligibles — soit 50 % de fairways touchés »*. Les fairways/greens manquants sont calculés depuis la meilleure étendue qui a débloqué le palier actuel.

**Collections (5 étendues de déblocage)** — une partie de 18 trous, les 5 dernières parties, le mois calendaire, la saison, ou tout l'historique ; il suffit qu'une des étendues atteigne le seuil :
- ⛳ **Les Maîtres du Fairway** : Le Poussin 20 %, Le Moineau 30 %, Le Faucon 40 %, Le Sniper 50 %, Le Laser 60 %, Le GPS Humain 70 %.
- 🥬 **Les Chirurgiens du Green** : Le Jardinier 15 %, Le Paysagiste 25 %, Le Chirurgien 35 %, Le Professeur 45 %, Le Maître Jedi 55 %, Le Green Master 65 %.

**Régularité mensuelle** — carte « 📅 Ton mois de golf » : % fairways / % GIR du mois avec le détail (ex. « 45 fairways touchés sur 70 départs éligibles »), le badge de niveau obtenu pour chaque domaine, et le bilan (nouveaux badges + évolution en points vs mois précédent). Badge attribué automatiquement chaque mois.

**Badges saisonniers** — 4 rendez-vous par an, 2 badges par saison (fairways + GIR) : Printemps « Le Réveil du Golfeur », Été « Le Roi des Fairways », Automne « Le Chasseur de Greens », Hiver « Le Survivant du Golf ». Seuils saisonniers : fairways 25/35/45/55/65/75 %, GIR 15/25/35/45/55/65 %.

**Progression personnelle (comparé à soi-même)** — Le Déclic (+5 pts fairways), Le Réveil (+5 pts GIR), Le Phénix (+10 pts les deux), Le Diesel (hausse sur 5 parties consécutives), Le Caméléon (progression sur 3 statistiques), La Métamorphose (score moyen et GIR améliorés d'une saison sur l'autre). Idéal pour les débutants ; acquis définitivement.

**Les Machines du Golf (les plus prestigieux)** — Le Golfeur Complet 50/40, Le Professionnel 60/50, Le Robot 70/60, Le Monstre 75/65, Le Dieu du Golf 80/70 (% fairways / % GIR) — réservés aux **saisons complètes avec 10 parties minimum**.

Les badges de progression (et les mérites classiques) peuvent être **mis en avant à côté de ton pseudo** (★ Afficher) pour que les autres joueurs les voient.

**Classements entre amis** (Statistiques → Classement) — 7 catégories en chips : Points, Fairways du mois, GIR de la saison, Progression (5 dernières parties vs les 5 d'avant), Régularité (écart-type des fairways, 3 parties min.), % de 1-putt, et Pénalités par partie. Un joueur qui ne fait pas beaucoup de birdies peut devenir champion de sa catégorie !

## 📝 Saisie avancée dans la grille

En activant « **Détails avancés par trou** » sur la carte, la grille de score gagne quatre lignes supplémentaires sous les putts, trou par trou :
- **Départ** : fairway touché ✓, manqué à gauche ← ou à droite → (un toucher fait défiler ; non compté sur les par 3) ;
- **Pén.** : nombre de pénalités (toucher pour augmenter, cycle 0-3) ;
- **Bunk.** : nombre de bunkers (toucher pour augmenter, cycle 0-3) ;
- **Raté** : **direction du green manqué** — court (C), long (L), gauche (←) ou droite (→) — qui alimente la répartition visuelle des approches (onglet Approches des statistiques).

Ces lignes remplacent l'ancienne section de détail en bas de l'écran : tout se saisit désormais dans la grille, ligne par ligne. Les données alimentent directement les statistiques FIR, approches/GIR (avec direction des ratés), scrambling, pénalités et bunkers. Un trou peut être enregistré à **0 putt** (trou terminé sans putter) : c'est une vraie valeur, comptée comme telle et jamais confondue avec une donnée manquante.

### ⛳ Chaque partie fait progresser

**Toutes les parties comptent à 100 %** — amicales comme compétitions : scores, FIR, GIR, putts, pénalités, mérites, badges et progression. Un fairway touché en compétition reste un fairway touché en amical !

Règles de fiabilité : seule une **carte réelle avec scores saisis** (partie non planifiée, parcours identifié) entre dans les calculs, et pour les FIR/GIR seuls les **trous renseignés** sont pris en compte (les pourcentages restent vides si la statistique n'a pas été notée).

La distinction reste claire entre statistiques **officielles** et **personnelles** : la progression, les badges et l'XP se gagnent partout, l'historique des compétitions et les classements officiels ne s'appuient que sur les compétitions — les parties amicales ne faussent jamais un classement sportif.

Deux collections complètent le tableau :
- **🏆 Collection Compétiteur** (compétitions uniquement) : Le Promu (1 compétition), Le Prétendant (5), Le Compétiteur (10), Le Grimpeur (25), Le Vétéran des épreuves (50), Le Gladiateur (100) ;
- **🎉 Collection Ambiance Club** (parties amicales uniquement) : Le Sociable (5 partenaires différents), Le Convivial (10), L'Explorateur (5 parcours découverts), Le Globe-trotter (10), L'Organisateur (10 parties organisées entre amis), L'Ambiance Club (20 parties amicales).

## 🏆 Armoire à trophées

Nouvelle page du **Vestiaire** : l'Armoire à trophées réunit tout ce que tu as gagné au fil du temps.

**Compétitions gagnées** — saisis toi-même tes victoires : nom de la compétition, date et formule du gain (**Brut** = score brut ajusté, ou **Net** = avec coups reçus). Chaque victoire ajoute un trophée 🏆 doré à l'étagère, avec sa date et sa formule ; un trophée se retire d'un simple geste.

**Mes badges** — tous les badges acquis sont alignés en grille bien rangée (mérites puis progression) : au survol de la souris ou au doigt, une infobulle dit à quoi chaque badge correspond, et un appui ouvre le détail complet dans une fenêtre.

## 📅 Badges par saison & comparaison de courbes

La section « Progression » du Carnet (Statistiques → Ma progression) est organisée en **onglets par saison (année)** : Total, 2024, 2025, 2026… Toutes les cartes (collections, badges saisonniers, progression personnelle, Machines du Golf) se recalculent sur les parties de l'année sélectionnée :
- **Total** : historique complet (comportement d'origine, badges persistés) ;
- **Une année** : les étendues de déblocage deviennent partie de 18 trous / 5 dernières / chaque saison / chaque mois / l'année entière ; les 4 saisons de l'année sont listées, même vides.

**📉 Comparer mes saisons** — graphique superposable : choisis la métrique (Fairways %, GIR % ou Score vs par) et deux années (Courbe A verte, Courbe B or) pour visualiser tes courbes partie après partie sur un même repère, avec la moyenne de chaque année en légende.

## 🎮 Gamification : XP, pronostics, parrainage & générations

### 🧪 Version d'essai (v1) : badges en aperçu

Pour la première version publique (jusqu'à ~100 utilisateurs, phase de tests et retour client) :

- Tous les **badges restent visibles et documentés** (infobulle au survol ou à l'appui, fiche détaillée), mais affichés **en grisés** avec la mention « 🔒 Sera déblocable dans une prochaine version ».
- Ils ne sont ni attribués, ni notifiés, ni récompensés en XP tant que le verrou est actif — en attendant, **tout compte** : l'historique est conservé et les badges se débloqueront rétroactivement à la levée du verrou (`BADGES_LOCKED = true` dans `js/app.js`, une seule constante à passer à `false`).
- Les **objectifs personnels** restent actifs et récompensés (ils ne sont pas des badges).
- Nouvelle collection **📉 Progression d'index (sur la confiance)** : l'index étant saisi manuellement par rapport au handicap officiel, la progression fulgurante est récompensée — Premier cran 🔧 (−3), La Pente douce 🪂 (−5), La Fusée 🚀 (−8), La Comète ☄️ (−10), calculés depuis la première carte enregistrée.

### ⚡ XP : progression centralisée et journalisée

Chaque joueur possède un **compte XP unique** alimenté par toutes les activités éligibles : partie enregistrée (+15), bonne performance 36 pts Stableford et plus (+30), 3 birdies ou mieux dans une même partie (+20), badge débloqué (+30), objectif personnel terminé (+100), défi match-play terminé (+20), participation à une compétition (+25), pronostic gagnant (+15), parrainage validé (+50), bonus de série 3 parties en 7 jours (+10) — valeurs regroupées dans `XP_RULES`, paramétrables.

- **Niveaux** : Débutant 🌱 → Régulier ⛳ → Confirmé 🏌 → Aguerri 🏅 → Expert 🥇 → Maître 🎖 → Légende 👑 (visibles dans le Vestiaire avec jauge de progression).
- **Journal des XP** : historique centralisé consultable — chaque opération trace l'utilisateur, le montant, la source, la référence (carte, badge…), la date, le motif et le statut (`ok`, `plafonné`, `annulé`, `correction`).
- **Plafond journalier** (150 XP/jour) et **multiplicateur ×2** débloquable au niveau Confirmé (24 h, 10 utilisations, activable volontairement) protègent l'équilibrage ; les opérations plafonnées restent tracées au journal. Les XP de la partie (base + performance) sont attribuées avant celles des badges débloqués dans la foulée.
- **Idempotence garantie** : un même (utilisateur, source, référence) ne rapporte jamais deux fois — modifier ou réenregistrer une carte ne rapporte rien, déplacer une carte dans un dossier ne rapporte rien.
- **Correction traçable** : supprimer ou invalider une partie annule ses XP et ajoute une entrée négative explicite au journal.
- Les **points de pronostics**, les **points des formules de jeu**, les **points match-play** et les **points de championnat** restent des systèmes séparés : l'XP peut récompenser leurs résultats, mais aucun solde n'est confondu.

### 📊 Pronostics : 100 % ludique, réservés aux matchs-play

Pour plus de clarté, les pronostics concernent **exclusivement les matchs-play** (1 contre 1, 2 contre 2…) et sont ouverts **à la création du match** :

- À l'étape 2 de la création d'un match-play, le créateur choisit **« Ouvrir aux pronostiques »** puis l'audience : **tout le monde, ses amis, ou un ou plusieurs groupes** (cases à cocher multiples).
- Une **notification est envoyée aux personnes concernées** (hors participants et créateur) dès l'ouverture.
- **Touches préconfigurées** proposées aux pronostiqueurs : victoire d'un camp, victoire de l'autre, égalité.
- **🎯 Pronostic personnalisé** : liste défilante des **scores finaux de match-play** (10&8, 9&8 … 2&1, 2 up, 1 up) — « à toi de faire au mieux ». Score exact trouvé = **+15 points** (contre +10 pour une touche simple).
- **Un seul pronostic par personne**, modifiable tant que le pronostic est ouvert ; verrouillage au **début de la rencontre**.
- **Conflit d'intérêts** : les participants du match ne peuvent pas parier (pronostic réservé aux spectateurs).
- **Validation automatique** depuis la carte validée (trou par trou) ou le résultat final déclaré (saisie rapide), avec traçabilité (clé + date de validation) — aussi bien à l'enregistrement de la carte qu'au résultat final rapide.
- **Annulation de règle prédéfinie** : partie supprimée, annulée ou invalidée → pronostics concernés annulés.
- Points **purement virtuels** : aucun dépôt, retrait ou échange contre de l'argent ou un bien de valeur ; les points de pronostics restent un système séparé des XP (le pronostic gagnant rapporte aussi +15 XP, journalisés).

### 🤝 Parrainage : de vrais golfeurs, pas des inscriptions

- Chaque joueur dispose d'un **code de parrain** (« PG-XXXX-X », Vestiaire) à partager ; le nouveau venu le saisit à l'inscription.
- Le parrainage n'est **validé que lorsque le filleul enregistre sa première carte** : une inscription seule ne suffit pas.
- À la validation : **+50 XP** au parrain et le badge **🎓 La Transmission** ; chaque opération est journalisée.

### 👨‍👩‍👧 Générations : inclusion et protection des mineurs

- Catégories d'âge (junior / adulte / senior) calculées **en interne** ; ni l'âge ni la date de naissance ne sont jamais affichés publiquement.
- **Collection « Générations » (5 badges)** : Le Lien des générations 🤝 (partie avec une autre génération), Trois générations 👨‍👩‍👧 (trois catégories réunies), La Transmission 🎓 (parrainage validé), Fidélité au parcours ⛳ (5 parties sur le même parcours), Années de pratique 📅 (trois ans dans l'app).
- Valorisation de la **progression personnelle** autant que de la performance, sans comparer directement les catégories d'âge.

### 🎒 Mon sac de golf & dossiers de cartes

- **Mon sac** (Vestiaire) : compose ton sac — clubs standard à cocher + **clubs personnalisés** (nom libre, ex. Wedge 60°) ; retrait d'un geste.
- **Dossiers de cartes** (Carnet) : range tes cartes dans des dossiers personnels ; le classement reste intact et rien n'influence les statistiques.

### 🔔 Notifications maîtrisées

Cloche avec **badge non-lus** dans l'en-tête, centre de notifications, interrupteur global, réglage « Exploits des amis », et anti-doublons (anniversaire, rappel de partie et notifications de groupe envoyés une seule fois).

## 🏆 Évolution du classement de championnat

Dans le détail d'un championnat (onglet **Groupes**), un **graphique temporel** trace la **position de chaque joueur après chaque compétition comptée** (axe horizontal : compétitions successives · axe vertical : position, 1 = premier ; classement net ou brut selon l'onglet actif). Une **courbe par joueur** avec ex æquo correctement gérés ; un joueur qui n'a pas encore joué n'a pas de point (jamais de classement inventé). La **légende permet d'afficher ou de masquer chaque courbe** (au-delà de 8 participants, seules les 8 premières courbes sont affichées par défaut). Toucher un **point** ouvre une **fiche interactive** : joueur, compétition, date, position obtenue et **classement général après cette compétition** (top 5 + ligne du joueur). Avec moins de 2 compétitions comptées, un message explicatif s'affiche au lieu du graphique. Le classement d'un championnat est consultable depuis l'onglet **Groupes › Classement** (sélecteur de championnat, message explicatif si tu n'en participes aucun) — le doublon « Classement » du Carnet a été supprimé pour éviter toute confusion.

## 🧱 Technique

- **HTML / CSS / JavaScript vanilla** — zéro dépendance, zéro build.
- **Tests automatisés** : `npm install jsdom` puis `node tests/test.js` (248 vérifications : calculs, XP, badges verrouillés, pronostics match-play, parrainage, générations, sac/dossiers, notifications, assistant ergonomique, onglet Tableau, tableau de bord statistiques avancé — SBA, jauge FIR, GIR + directions, putting, scrambling, maîtrise, sélection manuelle des parties, parcours Signal de Bougy et cartes du Championnat du Club — et **groupes avancés** : droits admin, inscriptions, tableaux Match Play/Foursome avec exemptions et corrections, pronostics anonymes et recalcul, calendrier, documents).
- Données de **démonstration** incluses (joueurs, parties, fil, défis) + **persistance localStorage**.
- Bouton « Réinitialiser les données de démonstration » dans le Vestiaire → Réglages.
- Design mobile-first (responsive), palette **vert golf + accents dorés sur fond crème**, pensé pour évoluer vers une app iOS/Android.

```
pitcher-golf/
├── index.html        # Structure & navigation
├── css/styles.css    # Design system (cartes, segments, steppers, modales, jauges, courbes…)
└── js/
    ├── data.js       # Données de démo + persistance (session, parcours perso)
    ├── logic.js      # Stableford, match-play (simple/foursome/4 balles), coups reçus, stats, classement
    ├── stats.js      # Couche calcul statistique pure (sans DOM, testable)
    └── app.js        # Vues, navigation, interactions, composants graphiques SVG
```

### Architecture du module statistiques (3 couches)

1. **`stats.js` — calcul pur** : fonctions sans accès au DOM, testables unitairement — `holeFacts` (putts, GIR, FIR, pénalités, bunkers par trou), `roundDetail` (agrégats d'une partie), `filterRounds` (période / parcours / format / type), `aggregateStats` (agrégat multi-parties + séries chronologiques), `windowCompare` + `computeInsights` (analyse automatique), `detectRecords` (records au moment de la sauvegarde), `BADGES` + `evaluateBadges` (mérites), `PRO_BENCHMARKS` + `compareWithPros` (comparaisons futures).
2. **`app.js` — interface** : onglets, filtres, composants graphiques SVG réutilisables (`gaugeHtml`, `distBarsHtml`, `lineChartHtml`), formulaire de saisie détaillée.
3. **`data.js` — modèle & persistance** : chaque partie stocke `index` (handicap au moment de la partie) et `details[]` par trou `{ p: putts, f: fairway, pen: pénalités, b: bunkers }` — toutes les valeurs sont facultatives (`null` = non renseigné).

## 🔮 Suites prévues (hors périmètre MVP)

**Module statistiques — comparaisons (architecture déjà en place)** :
- Comparaison avec les **amis** : score moyen, putts, GIR, FIR, birdies, évolution croisée.
- Comparaison avec les **pros** : niveaux de référence sélectionnables (moyenne du circuit, top 50, top 10) — `PRO_BENCHMARKS` et `compareWithPros` sont prêts, un aperçu est déjà visible dans « Ma progression ».
- Mode **stroke play** trou par trou sur un parcours identique (scores bruts séparés des points Stableford).

**Système de badges & récompenses (idées proposées, non développées)** : couleurs de profil par niveau (fer → bronze → argent → or), décorations de drapeau à côté de l'avatar, titres saisonniers (« Roi des pars 5 »), trophées partageables dans le fil, séries de défis personnels avec streaks.

Version premium (réductions greenfee chez les golfs partenaires), parrainage, comptes multi-utilisateurs réels et backend, notifications push, profils enseignants, export des statistiques, données GPS/capteurs (distance de drive), version iOS/Android.
