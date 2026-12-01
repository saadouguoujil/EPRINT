# EPRINT — Console web de gestion d'imprimantes

EPRINT est une application web de supervision d'imprimantes réseau. Elle lit l'état réel des imprimantes via **SNMP** (toners, bacs papier, impressions), l'affiche sur un tableau de bord en temps réel, génère des alertes automatiques et conserve un historique des relevés.

> Projet réalisé par **Saad Ouguoujil** du 13/07/2026 au 21/08/2026.
> Encadrement : M. Ilyass Belhilali.

---

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Stack technique](#stack-technique)
- [Architecture](#architecture)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lancement](#lancement)
- [Modes de fonctionnement SNMP](#modes-de-fonctionnement-snmp)
- [Modèle de données](#modèle-de-données)
- [Rôles et accès](#rôles-et-accès)
- [Déroulement du projet](#déroulement-du-projet)
- [Difficultés rencontrées](#difficultés-rencontrées)
- [Limites et perspectives](#limites-et-perspectives)

---

## Fonctionnalités

### Supervision
- **Dashboard temps réel** : état des bacs papier, niveaux de toners, état des impressions, résumé des alertes (rafraîchissement automatique toutes les 15 s).
- **Lecture SNMP réelle** des imprimantes réseau (testé sur une Konica Minolta bizhub C368 : 4 toners CMYK et 4 bacs papier).
- **Découverte dynamique** des composants (toners, bacs) via SNMP walk, quel que soit le modèle.
- **Mode simulation avec bascule automatique** : si l'imprimante est injoignable, un simulateur prend le relais à partir du dernier relevé connu, puis le système revient aux données réelles dès que la connexion est rétablie.
- **Page de lecture SNMP instantanée** (`/imprimante/live`), indépendante du cache et du cron.

### Alertes
- Création automatique d'une alerte quand un toner ou un bac passe **sous 15 %**.
- Statuts `ACTIVE` / `RESOLUE` : pas de doublons, résolution automatique quand le niveau redevient normal, nettoyage des alertes orphelines.

### Sauvegardes
- **Sauvegarde mensuelle** (cron le 1er du mois + déclenchement manuel).
- **Sauvegarde horaire** (cron toutes les heures) pour suivre l'évolution des consommables.
- Consultation du contenu d'une sauvegarde dans un panneau latéral (Drawer).

### Administration
- Gestion des comptes : liste, changement de rôle, suppression.
- **Découverte réseau** : scan d'une plage IP en SNMP, filtrage des imprimantes, ajout en un clic.
- Support **multi-imprimantes** (le polling boucle sur toutes les imprimantes enregistrées).
- Statut par imprimante : `EN_LIGNE`, `SIMULEE`, `HORS_LIGNE`.

### Utilisateurs et visiteurs
- Inscription, connexion, consultation et modification du profil, suppression du compte.
- **Historique des activités** filtrable par date (un utilisateur voit ses actions, un admin voit celles de toute l'équipe).
- **Espace visiteur** : page d'accueil publique et formulaire de contact stocké en base.

---

## Stack technique

| Catégorie | Technologie | Rôle |
| --- | --- | --- |
| Frontend | React (Vite) | Interface utilisateur |
| Frontend | TanStack Query | Cache et polling côté client |
| Frontend | Tailwind CSS | Styles et cohérence visuelle |
| Frontend | React Router | Routing protégé par rôle |
| Frontend | react-hot-toast, lucide-react | Notifications et icônes |
| Backend | Node.js / Express | API REST |
| Backend | mysql2 (SQL brut) | Accès base de données, sans ORM |
| Backend | jsonwebtoken / bcrypt | Authentification JWT (8 h) et hashage |
| Backend | net-snmp | Communication SNMP avec les imprimantes |
| Backend | node-cron | Polling et sauvegardes planifiées |
| Base de données | MySQL (XAMPP) | Stockage |
| Tests | Thunder Client (VS Code) | Tests manuels de l'API |

---

## Architecture

```
EPRINT/
├── backend/     # API Express, services SNMP, alertes, crons, accès MySQL
└── frontend/    # Application React (Vite)
```

```
Imprimante(s) ──SNMP (UDP 161)──► Backend Node/Express ──► MySQL
                                        │  ▲
                                   API REST (JWT)
                                        ▼  │
                                  Frontend React
```

**Choix notable :** SQL brut (`mysql2/promise`) plutôt qu'un ORM, pour maîtriser directement les requêtes et rester cohérent avec l'environnement XAMPP.

---

## Prérequis

- [Node.js](https://nodejs.org/) (version LTS recommandée) et npm
- [XAMPP](https://www.apachefriends.org/) avec MySQL démarré
- Pour le mode réel : accès réseau à l'imprimante (UDP 161) et SNMP activé sur celle-ci

---

## Installation

```bash
# Cloner le dépôt
git clone <url-du-depot>
cd EPRINT

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

Créer ensuite la base de données dans MySQL (phpMyAdmin ou ligne de commande) et importer le schéma SQL du projet.

---

## Configuration

Créer un fichier `.env` dans `backend/` (adapter les valeurs) :

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=eprint
JWT_SECRET=changez_moi_avec_une_valeur_longue_et_aleatoire
```

> Le secret JWT doit impérativement être renforcé avant tout déploiement réel.

---

## Lancement

```bash
# Terminal 1 — backend
cd backend
npm run dev    # ou: node server.js

# Terminal 2 — frontend
cd frontend
npm run dev
```

Le frontend est servi par Vite (par défaut `http://localhost:5173`) et communique avec l'API Express.

---

## Modes de fonctionnement SNMP

Le mode est défini dans la table `configuration` :

| Mode | Comportement |
| --- | --- |
| `auto` (défaut) | Tente le SNMP réel (timeout 3 s), bascule sur le simulateur en cas d'échec |
| `reel` | SNMP uniquement |
| `simulation` | Simulateur uniquement |

Chaque relevé porte une colonne `source` (`SNMP` ou `SIMULATION`) pour assurer la traçabilité.

---

## Modèle de données

Tables principales, issues du diagramme de classes UML :

`compte`, `imprimante`, `etat_plateau`, `etat_consommable`, `etat_impression`, `alerte`, `historique_activite`, `message_contact`, `backup_mensuel`, `backup_horaire`, `configuration`.

---

## Rôles et accès

| Rôle | Accès |
| --- | --- |
| Visiteur | Page d'accueil, formulaire de contact |
| Utilisateur | Dashboard, alertes, profil, historique personnel |
| Administrateur | Tout ce qui précède, plus gestion des comptes, sauvegardes, découverte réseau, gestion des imprimantes, historique global |

Les routes admin sont protégées par `router.use(authenticate, requireAdmin)`.

---

## Déroulement du projet

| Phase | Contenu |
| --- | --- |
| 1 | Initialisation (structure, choix techniques, modélisation) |
| 2 | Authentification et gestion des comptes |
| 3 | Dashboard et statistiques temps réel |
| 4 | Système d'alertes |
| 5 | Module admin (utilisateurs, sauvegarde mensuelle) |
| 6 | Historique des activités |
| 7 | Espace visiteur |
| 8 | Connexion SNMP réelle |
| 9 | Mode simulation avec bascule automatique |
| 10 | Refonte UI/UX |
| 11 | Sauvegardes horaires |
| 12 | Affichage du contenu des sauvegardes |
| 13 | Correction des alertes en doublon |
| 14 | Vérification de la fiabilité des données |
| 15 | Découverte réseau et multi-imprimantes |

### Fiabilité des données
La chaîne SNMP → base de données → interface a été validée à quatre niveaux : comparaison avec l'interface native PageScope de l'imprimante, page SNMP instantanée, script SNMP brut en ligne de commande, et vérification en base (`source = 'SNMP'`, horodatage récent). Un test physique (ajout/retrait de papier) a confirmé que les changements sont bien détectés.

---

## Difficultés rencontrées

| Difficulté | Cause | Solution |
| --- | --- | --- |
| Connexion admin en échec | Rôle stocké et rôle vérifié incohérents | Correction du contexte d'authentification frontend |
| Un seul toner/bac lu sur 4 | Index SNMP fixe | Passage à un walk/subtree dynamique |
| Alertes dupliquées (jusqu'à 13) | Vérification quotidienne sans état actif/résolu | Statut `ACTIVE`/`RESOLUE` et nettoyage des orphelines |
| Historique pollué | Ancien composant générique « Toner » | Nettoyage SQL et filtres backend/frontend |
| Une seule imprimante en dur | Pas de mécanisme de découverte | Scan réseau SNMP et ajout dynamique |

---

## Limites et perspectives

- **Sécurité de production non couverte** : rate limiting, HTTPS, secret JWT renforcé, CORS restreint.
- **Architecture réseau** : le backend doit se trouver sur le même réseau que les imprimantes. Un déploiement multi-sites nécessiterait un agent local par site ou un VPN.
- **Détail des impressions** (nom de fichier, propriétaire) non disponible via SNMP seul : nécessiterait un spouleur d'impression.
- **Tests automatisés absents** : validation manuelle à chaque étape (Thunder Client, vérifications en base).
- **Scan réseau** : à faire autoriser par l'équipe IT avant exécution, pour éviter de déclencher des alertes IDS/pare-feu.

---
