@echo off
setlocal
cd /d %~dp0

if not exist ..\.env (
  copy ..\.env.example ..\.env >nul
  echo Created .env from .env.example
)

docker compose up -d --build
endlocal
