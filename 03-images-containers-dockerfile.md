# 3. Images, containers, and Dockerfile optimization

## Image versus container

An image is the reusable recipe result; a container is a runtime instance. Multiple containers can start from one image. Container writes go to a temporary writable layer unless they are redirected to a volume or bind mount.

```bash
docker build -t docker-learning-lab:local .
docker run --rm -p 3000:3000 docker-learning-lab:local
docker image history docker-learning-lab:local
```

## Read the Dockerfile top to bottom

This lab uses two stages:

1. `build` installs production dependencies and copies the source.
2. `runtime` starts from a clean base and copies only the runtime files.

The important optimization is not merely “use Alpine.” It is to make the final image contain less code, fewer tools, and fewer opportunities for accidental secret leakage.

### Optimization checklist

- Use a trusted, intentionally selected base image and update it regularly.
- Add a `.dockerignore` so `node_modules`, `.git`, logs, and `.env` do not enter the build context.
- Copy lockfiles before source files so dependency layers remain cacheable.
- Use `npm ci` (or the equivalent package-manager lockfile mode) for reproducible installs.
- Use multi-stage builds to keep compilers and development tools out of production.
- Run as a non-root user where possible.
- Make the process foreground, handle `SIGTERM`, and expose a real health endpoint.
- Never use `ARG` or `ENV` for secrets; image history can preserve them.
- Pin image digests in higher-assurance production pipelines.

## Build cache intuition

Docker caches each instruction and invalidates the changed instruction and everything after it. If you copy all source before installing dependencies, any source edit can invalidate the install layer. This repository copies `package*.json` first, then runs `npm ci`, then copies source.

## Container lifecycle

```bash
docker run --name lab -d -p 3000:3000 docker-learning-lab:local
docker logs lab
docker exec -it lab sh
docker stop lab
docker rm lab
```

`docker stop` asks the process to exit gracefully. `docker rm` removes the stopped container, but not the image. The `--rm` flag combines cleanup with a one-off run.
