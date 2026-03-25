# AutoPro - Gestion d'Atelier Automobile

Application web complète de gestion pour un atelier de réparation automobile / fournisseur de pièces détachées.

## Architecture

- **Frontend**: React + Vite + TailwindCSS + shadcn/ui
- **Backend**: Java Spring Boot 3.2
- **Base de données**: PostgreSQL 16

## Lancement avec Docker

### Prérequis
- Docker
- Docker Compose

### Démarrage

```bash
# Lancer l'application complète
docker-compose up -d

# Ou reconstruire les images
docker-compose up -d --build
```

L'application sera accessible sur:
- **Frontend**: http://localhost
- **Backend API**: http://localhost:8080/api
- **PostgreSQL**: localhost:5432

### Arrêter l'application

```bash
docker-compose down

# Pour supprimer les volumes (données)
docker-compose down -v
```

## Développement local

### Backend

```bash
cd backend

# Démarrer PostgreSQL
docker run -d --name autopro-postgres \
  -e POSTGRES_DB=autopro \
  -e POSTGRES_USER=autopro \
  -e POSTGRES_PASSWORD=autopro123 \
  -p 5432:5432 \
  postgres:16-alpine

# Lancer le backend
./mvnw spring-boot:run
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Le frontend sera accessible sur http://localhost:5173

## Structure du projet

```
garage-pro/
├── backend/                 # API Spring Boot
│   ├── src/main/java/com/autopro/
│   │   ├── entity/         # Entités JPA
│   │   ├── repository/     # Repositories Spring Data
│   │   ├── controller/     # Contrôleurs REST
│   │   └── config/         # Configuration
│   └── pom.xml
├── frontend/               # Application React
│   ├── src/
│   │   ├── api/           # Client API
│   │   ├── components/    # Composants React
│   │   ├── pages/         # Pages
│   │   └── lib/           # Utilitaires
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Fonctionnalités

### Interface Client (publique)
- Landing page avec section héro et avantages
- Catalogue de produits avec recherche et filtrage par catégorie
- Détail produit avec galerie d'images
- Panier et passage de commande
- Formulaire de contact

### Interface Admin
- Dashboard avec KPIs et graphiques
- Gestion des clients (CRUD)
- Gestion des produits avec upload d'images
- Gestion des catégories
- Gestion des devis et factures
- Gestion des commandes
- Gestion des fournisseurs
- Entrées de marchandise
- Historique des mouvements de stock
- Messages de contact

## API REST

| Endpoint | Description |
|----------|-------------|
| GET/POST /api/produits | Liste/Création produits |
| GET/PUT/DELETE /api/produits/:id | CRUD produit |
| GET/POST /api/categories | Liste/Création catégories |
| GET/POST /api/clients | Liste/Création clients |
| GET/POST /api/commandes | Liste/Création commandes |
| GET/POST /api/devis | Liste/Création devis |
| POST /api/devis/:id/convert-to-facture | Convertir devis en facture |
| GET/POST /api/factures | Liste/Création factures |
| GET/POST /api/fournisseurs | Liste/Création fournisseurs |
| GET/POST /api/entreemarchandises | Liste/Création entrées |
| GET /api/mouvementstocks | Liste mouvements de stock |
| GET/POST /api/contacts | Liste/Création messages |
| GET /api/dashboard/stats | Statistiques dashboard |
| POST /api/upload | Upload de fichiers |
