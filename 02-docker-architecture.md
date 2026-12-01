# 2. Docker architecture

## Main pieces

```text
                 docker build / run / compose
Developer CLI ───────────────────────────────┐
                                              │ Docker API
                                              ▼
                                      Docker Engine
                                      ├─ images
                                      ├─ containers
                                      ├─ networks
                                      └─ volumes
                                              │
                         pull / push          │ run
                 ┌──────────────────┐        ▼
                 │ Container registry│ ◀── image layers ── Container process
                 │ (Docker Hub, etc.) │
                 └──────────────────┘
```

- **Docker CLI**: the client you use to issue commands.
- **Docker Engine / daemon**: the long-running service that builds images and creates containers, networks, and volumes.
- **Image**: an immutable, layered filesystem plus metadata such as the default command and exposed port.
- **Container**: a runnable instance of an image with its own writable layer and isolated process/network/filesystem views.
- **Registry**: a repository for sharing images. `docker pull` downloads layers; `docker push` uploads them.
- **Compose**: a declarative client-side model for a multi-container application.

On Docker Desktop, the Engine runs inside a lightweight Linux VM because Linux containers need a Linux kernel. On a Linux host, the daemon can use the host kernel directly.

## Control plane vs. data plane

The CLI is mostly a control-plane client: it asks the Engine to create resources. The actual application request is data-plane traffic that enters a published port, crosses Docker networking, and reaches the process inside the container.

## Names matter

Compose creates a project-scoped network. In this repository the app reaches Redis at `redis:6379` because Compose provides service-name DNS. `localhost` from inside the app container means the app container itself; it does not mean the Redis container.

## Useful inspection commands

```bash
docker version
docker info
docker image inspect docker-learning-lab:compose
docker compose ps
docker compose config
docker network inspect docker-learning-lab_default
```

`docker compose config` is especially useful because it renders environment-variable substitution and shows the actual model that Compose will apply.
