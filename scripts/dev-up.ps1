# One-command dev startup (docker compose)
$ErrorActionPreference = "Stop"
$projectRoot = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $projectRoot

if (-Not (Test-Path .\.env)) {
  Copy-Item .\.env.example .\.env
  Write-Host "Created .env from .env.example"
}

docker compose up -d --build
