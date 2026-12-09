$ErrorActionPreference = "Stop"

Write-Host "Banyurejo Livestock Hub - Local Setup" -ForegroundColor Green
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { throw "Node.js belum terpasang. Install Node.js 22 LTS terlebih dahulu." }
if (-not (Test-Path ".env.local")) { Copy-Item ".env.example" ".env.local"; Write-Host ".env.local dibuat dari .env.example. Silakan cek JWT_SECRET." -ForegroundColor Yellow }

npm install
npm run db:init
npm run db:seed
Write-Host "Setup selesai. Jalankan: npm run dev" -ForegroundColor Green
