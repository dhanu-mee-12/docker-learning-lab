# 1. Containers vs. virtual machines

## The short version

A **virtual machine (VM)** virtualizes hardware. Each VM contains a full guest operating system, its libraries, and its application. A **container** virtualizes the operating-system process boundary. Containers share the host kernel but package an application's user-space filesystem, dependencies, and startup command.

| Concern | Virtual machine | Container |
| --- | --- | --- |
| Isolation boundary | Hypervisor + guest kernel | Kernel namespaces, cgroups, capabilities |
| Guest OS | Full OS per VM | No separate kernel required |
| Startup | Usually seconds to minutes | Usually milliseconds to seconds |
| Image size | Often GBs | Often MBs to hundreds of MBs |
| Density | Lower | Higher |
| Best fit | Different kernels, strong hardware boundary, legacy OS | Repeatable application packaging and service deployment |

Containers are not “tiny VMs.” A container is a normal process with extra isolation and resource controls. That is why a container cannot independently run a kernel that differs from the host kernel in the same way a VM can.

## Why use containers?

- **Consistency**: the same image can run on a laptop, CI runner, or server.
- **Fast feedback**: rebuild and start cycles are short.
- **Clear ownership**: the image describes the runtime contract.
- **Composable services**: a web app, database, and queue can be versioned independently.

## What containers do not solve automatically

Containers do not replace application security, backups, observability, or least privilege. Treat images as software supply-chain artifacts: pin important base versions, scan them, avoid secrets in layers, run as a non-root user, and keep durable state in a database or volume.

## Try it

Start the lab with Compose and compare the two isolation layers:

```bash
docker compose up --build
# in another terminal
docker compose exec app ps
```

You are looking at the application process inside a container, not at a second full operating system.
