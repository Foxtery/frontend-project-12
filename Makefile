PORT ?= 5001

.PHONY: install build start start-backend start-frontend lint

install:
	npm ci

build:
	npm run build

start:
	npx start-server -s ./dist -p $(PORT)

start-backend:
	mkdir -p dist
	npx start-server -s ./dist -p 5001

start-frontend:
	npm run dev

lint:
	npm run lint
