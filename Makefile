.DEFAULT_GOAL := help

help:
	@printf '%s\n' 'make build   Build the Docker image' 'make up      Start the Compose stack' 'make down    Stop the stack and remove containers' 'make logs    Follow application logs' 'make clean   Remove containers, network, and volume'

build:
	docker build -t docker-learning-lab:local .

up:
	docker compose up --build

down:
	docker compose down

logs:
	docker compose logs -f app

clean:
	docker compose down -v --remove-orphans
