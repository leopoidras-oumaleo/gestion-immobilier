# Refonte ImmoTracker — Design

Date : 19/12/2026 · Statut : en attente de validation (décisions : front A, loyers saisis à la main, revente en v2)

## 1. Intention

Un site perso pour suivre ses appartements locatifs comme on suit un portefeuille d'actions sur Trade Republic : en un coup d'œil, savoir si chaque bien (et l'ensemble) est **en positif ou en négatif**, avec un graphe qui montre l'évolution dans le temps. Puis pouvoir tout documenter par bien : infos, prêt, transactions, équipements remplacés.

On **repart de zéro** (réécriture complète du dépôt actuel), même objectif.

## 2. Objectifs / non-objectifs / anti-objectifs

**Objectifs**
- Accueil type Trade Republic : total, graphe central de rentabilité, liste des biens avec gain/perte.
- Espace « Mes biens » : liste + fiche détaillée par bien (Infos, Transactions, Équipements).
- Ajouter / modifier / supprimer biens, prêts, transactions, équipements.
- Look moderne fintech (Revolut / Trade Republic).

**Non-objectifs (v1)**
- Gestion des locataires, baux, quittances, relances.
- Déclaration fiscale, calcul d'impôts.
- Import bancaire automatique.
- Multi-utilisateurs / partage.
- Transactions récurrentes automatiques (loyers, copro) : saisie manuelle, car le loyer varie.
- Revente d'un bien (prévu en v2).
- Application mobile native (le site doit juste être lisible sur téléphone).

**Anti-objectifs** (échec même si ça « marche »)
- Un look de back-office / tableur gris.
- Un graphe faux ou incompréhensible (ex. qui ignore les mensualités de prêt).
- Devoir saisir à la main chaque mensualité de prêt.

## 3. Contraintes

- **Imposé** : backend Java Spring Boot + PostgreSQL.
- Repartir de zéro : l'ancien code (backend + frontend) est supprimé et remplacé.
- Langue de l'interface : français. Montants en euros.

## 4. Approches considérées (front)

| | Approche | Pour | Contre |
|---|---|---|---|
| **A** ⭐ choisie | React + Tailwind + shadcn/ui + Recharts | Rendu fintech, graphe fluide, composants prêts, continuité avec l'existant | 2 apps à lancer |
| B | Angular + Material | Structure proche du Java | Verbeux, style moins fintech |
| C | Thymeleaf + htmx (tout Java) | 1 seule app | Graphe interactif bricolé, contraire au look voulu |

L'utilisateur a choisi **A**.

## 5. Ce que l'utilisateur verra

### 5.1 Accueil
```
┌─────────────────────────────────────────────┐
│  Patrimoine                                  │
│  + 12 430 €     ▲ +4,2 % (vs apport)         │
│                                              │
│      ╱‾‾╲      ╱‾‾‾‾‾‾                       │
│  ___╱    ╲____╱        ← graphe cash-flow    │
│                                              │
│  [1M] [6M] [1A] [5A] [Tout]                  │
├─────────────────────────────────────────────┤
│  Mes biens                                   │
│  🏠 T2 Lyon 3e          + 8 200 €   ▲ vert   │
│  🏠 Studio Grenoble     − 1 150 €   ▼ rouge  │
└─────────────────────────────────────────────┘
```
- Gros chiffre = cash-flow cumulé total à aujourd'hui (vert si ≥ 0, rouge sinon).
- Graphe : courbe du cash-flow cumulé mois par mois, sélecteur de période. Survol = valeur du mois.
- Cliquer un bien = ouvre sa fiche (qui a son propre graphe, même format).

### 5.2 Mes biens
- Liste/cartes des biens + bouton « Ajouter un bien ».
- Fiche d'un bien, en-tête avec son cash-flow cumulé + son graphe, puis 3 onglets :
  1. **Infos** : adresse, ville, code postal, surface, type (studio, T2…), année de construction, date et prix d'achat, frais d'achat (notaire, agence, dossier, garantie), taxe foncière annuelle, notes. Bloc **Prêt** (facultatif) : banque, montant emprunté, taux annuel, durée (mois), date de 1re échéance, assurance mensuelle. Affiche la mensualité calculée, l'apport calculé et le capital restant dû.
  2. **Transactions** : liste datée, filtrable par catégorie. Chaque transaction : date, montant, sens (entrée/sortie), catégorie, libellé, note. Catégories : Loyer, Charges de copropriété, Frais d'agence, Travaux, Taxe foncière, Assurance PNO, Frais de gestion, Autre (entrée), Autre (sortie).
  3. **Équipements** : historique des changements. Chaque ligne : équipement (lave-vaisselle, frigo, chaudière… texte libre avec suggestions), date de remplacement, coût, marque/modèle, durée de garantie, note. Option « créer aussi la transaction Travaux » pour que le coût compte dans la rentabilité.

### 5.3 Style
- Mode sombre par défaut, fond quasi noir, cartes légèrement plus claires, coins arrondis, typo sans-serif large pour les montants, vert/rouge uniquement pour le gain/perte. Animations douces sur le graphe.
- Responsive : lisible sur mobile (une colonne).

## 6. Règles de calcul (le cœur)

**Cash-flow cumulé d'un bien à la date D** =
  somme des transactions « entrée » jusqu'à D
  − somme des transactions « sortie » jusqu'à D
  − apport et frais d'achat (comptés à la date d'achat)
  − mensualités de prêt échues jusqu'à D (capital + intérêts + assurance).

- Les **mensualités de prêt sont calculées automatiquement** à partir des paramètres du prêt (prêt amortissable à mensualités constantes, formule classique), jamais saisies à la main.
- **Sortie initiale** (à la date d'achat) = prix d'achat + frais d'achat − montant emprunté. L'apport n'est donc pas saisi : il est calculé et affiché. Sans prêt, c'est prix + frais.
- La **taxe foncière annuelle** des Infos est purement informative : elle n'entre pas dans le calcul (on la saisit en transaction « Taxe foncière » quand on la paie), pour éviter le double comptage.
- Global = somme des biens.
- Le graphe a un point par jour (courbe en escalier, la valeur ne change qu'aux dates de mouvements), du premier achat à aujourd'hui.
- Sélecteur de période (1M, 6M, 1A, 5A, Tout) : zoome le graphe ; le gros chiffre reste le cumul total à aujourd'hui, et en dessous s'affiche la variation sur la période choisie (comme Trade Republic).
- Le pourcentage affiché = cash-flow cumulé / sortie initiale.

> Note (appel du designer) : ce calcul mesure l'argent réellement sorti/rentré de ta poche. Il **n'inclut pas** la valeur de revente du bien ni le capital remboursé comme « gain ». Un bien financé à crédit apparaîtra donc souvent en négatif au début. Une v2 pourrait ajouter une « valeur estimée » pour afficher aussi le patrimoine net.

## 7. Ce qui est décidé sur le « comment »

- Back : Spring Boot (version actuelle du dépôt : 4.1, Java 25), Spring Data JPA, PostgreSQL, Liquibase pour le schéma, API REST JSON `/api/...`.
- Front : React + TypeScript + Vite, Tailwind CSS, shadcn/ui, Recharts.
- Les calculs de cash-flow (série du graphe) sont faits **côté back** et exposés par l'API ; le front ne fait qu'afficher.

## 8. Appels du designer (modifiables)

- Un seul utilisateur. Protection par un login simple (identifiant + mot de passe configurés côté serveur, Spring Security, session). Pas d'inscription.
- Pas de reprise des données de l'ancienne app : base neuve.
- Lancement local via `docker compose` (PostgreSQL + back + front). Hébergement en ligne hors périmètre v1.
- Bouton « Dupliquer » sur une transaction (reprend catégorie, montant, libellé, date +1 mois, modifiable) pour accélérer la saisie mensuelle des loyers.
- Montants stockés en centimes (entiers) pour éviter les erreurs d'arrondi.
- Suppression d'un bien = supprime ses transactions, prêt et équipements (avec confirmation).

## 9. Laissé au builder

- Découpage des packages Java, noms des endpoints, structure des composants React.
- Prêt : taux fixe uniquement, pas de différé ni de remboursement anticipé en v1.
- Choix des bibliothèques secondaires (formulaires, requêtes HTTP, dates).
- Stratégie de tests (au minimum : tests unitaires du calcul de mensualité et du cash-flow cumulé).
- CI (le Jenkinsfile actuel peut être supprimé ou adapté).
