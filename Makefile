.PHONY: build up down logs help

help:
	@echo "Available commands:"
	@echo "  make build    - Build the Docker image"
	@echo "  make up       - Start the application in background"
	@echo "  make down     - Stop the application"
	@echo "  make logs     - View application logs"

build:
	docker-compose build

up:
	npx supabase start
	docker-compose up -d

down:
	docker-compose down
	npx supabase stop

logs:
	docker-compose logs -f
