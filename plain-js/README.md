# Docker Todo App

A full-stack Todo app with:
- **Frontend**: Plain HTML + CSS + JS (served by Nginx)
- **Backend**: Node.js + Express REST API
- **Database**: MySQL 8

## Project Structure

```
docker-app/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
└── frontend/
    ├── Dockerfile
    └── index.html
```

## Ports

| Service  | Port |
|----------|------|
| Frontend | http://localhost:8080 |
| Backend  | http://localhost:3000 |
| MySQL    | localhost:3306 |

## How to Run

```bash
# 1. Build and start all services
docker compose up --build

# 2. Open in browser
open http://localhost:8080

# 3. Stop everything
docker compose down

# 4. Stop and remove volumes (wipes DB)
docker compose down -v
```

## API Endpoints

| Method | Endpoint           | Description       |
|--------|--------------------|-------------------|
| GET    | /api/todos         | Get all todos     |
| GET    | /api/todos/:id     | Get one todo      |
| POST   | /api/todos         | Create todo       |
| PUT    | /api/todos/:id     | Update todo       |
| DELETE | /api/todos/:id     | Delete todo       |
| GET    | /health            | Health check      |
