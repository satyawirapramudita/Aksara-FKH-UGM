#!/usr/bin/env bash
set -euo pipefail

echo "Banyurejo Livestock Hub - Local Setup"
command -v node >/dev/null || { echo "Node.js belum terpasang. Install Node.js 22 LTS terlebih dahulu."; exit 1; }
if [ ! -f .env.local ]; then cp .env.example .env.local; echo ".env.local dibuat. Periksa JWT_SECRET sebelum digunakan."; fi
npm install
npm run db:init
npm run db:seed
echo "Setup selesai. Jalankan: npm run dev"
