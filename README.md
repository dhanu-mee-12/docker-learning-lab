s# Docker Learning Lab

A practical repository for learning containers, Docker architecture, image/container workflows, networking, volumes, environment variables, Dockerfiles, and Docker Compose.

## Learning outcomes

By the end of this lab you should be able to:

1. Explain containers vs. virtual machines and the Docker client/daemon/image/container architecture.
2. Build, run, inspect, network, stop, remove, and publish Docker containers.
3. Use volumes for data that must outlive a container, and pass configuration through environment variables.
4. Optimize a Dockerfile with a small runtime image, layer-aware ordering, a non-root user, and a `.dockerignore`.
5. Use Docker Compose to define an application and its supporting service as reproducible infrastructure.
6. Trace the complete path: **source code → Dockerfile → image → container → Compose → running application**.

## Repository map

```text
.
├── app/
│   ├── package.json       # Minimal Node application metadata
│   ├── package-lock.json  # Reproducible npm install
│   ├── src/server.js      # HTTP server and JSON endpoints
│   └── public/            # Browser UI served by the app
├── docs/
│   ├── 01-containers-vs-vms.md
│   ├── 02-docker-architecture.md
│   ├── 03-images-containers-dockerfile.md
│   └── 04-commands-networking-volumes-compose.md
├── .github/workflows/ci.yml
├── .dockerignore
├── compose.yaml
├── Dockerfile
├── .env.example
└── Makefile
```

## Prerequisites

- Docker Engine 24+ with Docker Compose v2 (`docker compose version`)
- Git
- A browser or `curl`

Node.js is only needed if you want to run the source directly; the normal lab runs everything in containers.

## Quick start with Compose

```bash
cp .env.example .env
docker compose up --build
```

Open <http://localhost:3000>. In another terminal:

```bash
curl http://localhost:3000/health
curl http://localhost:3000/api/info
```

The Compose stack contains:

- `app`: the web application built from the repository Dockerfile.
- `redis`: a supporting service reachable at hostname `redis` on the private Compose network.
- `redis-data`: a named volume mounted into Redis at `/data`, so Redis data is not tied to one container's writable layer.

Stop the foreground process with `Ctrl+C`, or use:

```bash
docker compose down       # remove containers and network, keep the named volume
docker compose down -v    # also remove the named volume (destructive)
```

## The source-to-running chain

1. **Source code**: edit `app/src/server.js` and `app/public/`.
2. **Dockerfile**: describes how to install the app and assemble a production image.
3. **Image**: `docker build -t docker-learning-lab:local .` creates an immutable, layered artifact.
4. **Container**: `docker run --rm -p 3000:3000 docker-learning-lab:local` starts an isolated process from the image.
5. **Docker Compose**: `docker compose up --build` coordinates the app, Redis, network, health checks, and volume.
6. **Running application**: visit `http://localhost:3000` and inspect `/health` and `/api/info`.

## Essential command practice

```bash
# Images
docker build -t docker-learning-lab:local .
docker image ls
docker image inspect docker-learning-lab:local

# Containers
docker run --name docker-lab -d -p 3000:3000 docker-learning-lab:local
docker ps
docker logs -f docker-lab
docker exec -it docker-lab sh
docker inspect docker-lab
docker stop docker-lab && docker rm docker-lab

# Networks and volumes
docker network ls
docker volume ls
docker compose ps
docker compose exec app sh
```

## Guided labs

Read the docs in order:

1. [Containers vs virtual machines](docs/01-containers-vs-vms.md)
2. [Docker architecture](docs/02-docker-architecture.md)
3. [Images, containers, and Dockerfile optimization](docs/03-images-containers-dockerfile.md)
4. [Commands, networking, volumes, environment variables, and Compose](docs/04-commands-networking-volumes-compose.md)

### Suggested experiments

```bash
# Change configuration without rebuilding the image
MESSAGE="Compose changed this at runtime" docker compose up

# Build and run the image without Compose
docker build -t docker-learning-lab:experiment .
docker run --rm -p 3000:3000 -e MESSAGE="Hello from docker run" docker-learning-lab:experiment

# See the Compose network and named volume
docker network inspect docker-learning-lab_default
docker volume inspect docker-learning-lab_redis-data
```

## Why this Dockerfile is optimized

- `node:22-alpine` keeps the runtime image smaller than a full Debian-based image.
- Dependency metadata is copied before source code, allowing the dependency layer to stay cached when source files change.
- The build uses `npm ci` for deterministic installation.
- The final stage copies only the files required at runtime.
- The process runs as the non-root `node` user.
- `.dockerignore` prevents local dependencies, Git metadata, logs, and secrets from entering the build context.
- `HEALTHCHECK` gives Compose a meaningful readiness signal.

## Troubleshooting

- **Port already in use**: set `APP_PORT=3001` in `.env` and run Compose again; the container still listens on port 3000.
- **Stale build**: use `docker compose build --no-cache` only when you intentionally want to discard build cache.
- **Permission issue with volume**: use Docker-managed named volumes rather than bind-mounting database files on the host.
- **Cannot reach Redis from the host**: Redis is intentionally private. From the app container, use hostname `redis`, not `localhost`.

## Safety note

`.env` is ignored by Git. Put only local development values there; never commit passwords, tokens, or production credentials.

## License

MIT
