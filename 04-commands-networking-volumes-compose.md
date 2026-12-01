# 4. Commands, networking, volumes, environment variables, and Compose

## Command groups

```bash
# Discover
docker ps -a
docker image ls
docker volume ls
docker network ls

# Observe
docker logs -f <container>
docker stats
docker inspect <container>

# Operate
docker start <container>
docker stop <container>
docker restart <container>
docker rm <container>
docker rmi <image>
```

Use `docker exec` for a command in a running container. It is not a replacement for logging, monitoring, or a production shell workflow.

## Networking

Docker networks provide isolation and name-based service discovery. Compose creates one default bridge network for this project. `app` can resolve `redis` because the service name becomes a DNS name:

```bash
docker compose exec app node -e "fetch('http://redis:6379').catch(e => console.log('Redis speaks a different protocol:', e.code || e.message))"
docker compose exec app getent hosts redis
```

The app port is published to the host with `APP_PORT:3000`. The Redis port is not published, so it is reachable by other Compose services but not directly from the host.

## Environment variables

Environment variables are runtime configuration, not a replacement for secrets management:

```bash
MESSAGE="A one-off message" docker compose up
```

The app reads `PORT`, `APP_NAME`, `MESSAGE`, `NODE_ENV`, and `REDIS_URL`. Compose substitutes values from the shell, `.env`, or the defaults in `compose.yaml`. Inspect the resolved configuration with `docker compose config`.

## Volumes and persistence

The container writable layer is disposable. The named `redis-data` volume is mounted at `/data` and uses Redis append-only persistence. Removing containers keeps the volume:

```bash
docker compose down
docker volume ls
docker compose up
```

Removing the volume is destructive:

```bash
docker compose down -v
```

Back up important data with an application-aware process; a volume alone is not a backup.

## Compose mental model

Compose is a declarative application definition. It describes build context, image, ports, environment, dependency health, restart behavior, networks, and volumes. It makes the stack repeatable for local development and testing; production orchestration may require a platform such as Kubernetes or a managed container service.

```bash
docker compose config
docker compose up --build -d
docker compose ps
docker compose logs -f app
docker compose down
```
