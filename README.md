# ImmoTracker

Suivez vos appartements comme un portefeuille d'actions : un graphe de cash-flow cumulé
(tout ce qui rentre moins tout ce qui sort, mensualités de prêt comprises), et pour chaque
bien ses infos, son prêt, ses transactions et l'historique des équipements remplacés.

- Backend : Java 25, Spring Boot 4.1, PostgreSQL, Liquibase
- Frontend : React, TypeScript, Vite, Tailwind CSS, Recharts

## Lancer l'application (Docker)

Prérequis : Docker Desktop.

1. Copiez `.env.example` en `.env` et choisissez votre identifiant et mot de passe.
2. Lancez :
   ```bash
   docker compose up --build
   ```
3. Ouvrez http://localhost:3000 et connectez-vous.

Les données sont gardées dans le volume Docker `db-data` (elles survivent à un redémarrage).

## Développer

Prérequis : Java 25, Node 22, Docker (pour la base et les tests).

```bash
# 1. La base de données seule
docker compose up -d db

# 2. Le backend (http://localhost:8080) — identifiants par défaut admin / changeme
cd backend && ./mvnw spring-boot:run

# 3. Le frontend (http://localhost:5173), qui relaie /api vers le backend
cd frontend && npm install && npm run dev
```

## Tests

```bash
cd backend && ./mvnw test      # API + calculs (PostgreSQL lancé par Testcontainers)
cd frontend && npm test        # formats et périodes du graphe
```

## Règles de calcul

- **Sortie initiale** à la date d'achat = prix + frais d'achat − montant emprunté (= l'apport).
- Chaque **mensualité** (calculée depuis le taux, la durée et la 1re échéance) + l'assurance est déduite à sa date.
- Chaque **transaction** est ajoutée (entrée) ou déduite (sortie) à sa date ; celles dans le futur ne comptent pas encore.
- La taxe foncière annuelle de la fiche est indicative : saisissez-la en transaction quand vous la payez.
- Pourcentage affiché = cash-flow cumulé / sortie initiale.

Un bien acheté à crédit est donc souvent en négatif au début : c'est normal.

## Conception

- Design : `docs/superpowers/specs/2026-12-19-refonte-immotracker-design.md`
- Plan : `docs/superpowers/plans/2026-12-19-refonte-immotracker.md`
