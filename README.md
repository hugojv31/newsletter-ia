# Newsletter IA

Page d'inscription moderne pour une newsletter dédiée à l'intelligence artificielle.

## Stack

- **Front-end** : HTML / CSS / JavaScript vanilla
- **Back-end** : Node.js + Express
- **Base de données** : SQLite (via `better-sqlite3`, aucune installation externe requise)

---

## Installation & démarrage

```bash
# 1. Cloner / télécharger le projet, puis :
npm install

# 2. (Optionnel) Configurer l'environnement
cp .env.example .env
# Éditez .env pour changer le port ou le mot de passe admin

# 3. Lancer le serveur
npm start
```

Le site est accessible sur **http://localhost:3000**

---

## Configuration (fichier `.env`)

| Variable         | Défaut          | Description                             |
|------------------|-----------------|-----------------------------------------|
| `PORT`           | `3000`          | Port d'écoute du serveur                |
| `ADMIN_PASSWORD` | `admin2024`     | Mot de passe pour accéder à la liste    |
| `DB_PATH`        | `./newsletter.db` | Chemin vers le fichier SQLite         |

---

## API

### `POST /subscribe`

Inscrit un nouvel abonné.

**Corps de la requête (JSON) :**
```json
{
  "firstName": "Marie",
  "lastName": "Dupont",
  "email": "marie@exemple.fr"
}
```

**Réponses :**
- `201` — Inscription réussie
- `400` — Champ manquant ou email invalide
- `409` — Email déjà inscrit
- `500` — Erreur serveur

---

### `GET /subscribers?password=VOTRE_MOT_DE_PASSE`

Retourne la liste de tous les abonnés au format JSON.

```
http://localhost:3000/subscribers?password=admin2024
```

**Export CSV :**

Ajoutez `&format=csv` pour télécharger un fichier CSV :

```
http://localhost:3000/subscribers?password=admin2024&format=csv
```

---

## Scripts disponibles

| Commande      | Description                              |
|---------------|------------------------------------------|
| `npm start`   | Lance le serveur en production           |
| `npm run dev` | Lance le serveur avec rechargement auto  |

---

## Structure du projet

```
newsletter-ia/
├── public/
│   ├── index.html      # Page d'inscription
│   ├── styles.css      # Styles (thème sombre)
│   └── script.js       # Validation & appel API
├── server.js           # Serveur Express + API
├── .env                # Configuration (ignoré par git)
├── .env.example        # Modèle de configuration
├── package.json
└── README.md
```
