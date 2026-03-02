#!/bin/bash

GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

echo " Analyse des extensions autorisées par dossier..."
ERROR_COUNT=0

check_extensions() {
    local dir=$1
    local allowed_exts=$2
    
    local bad_files=$(find "$dir" -type f \
        -not -path "*/node_modules/*" \
        -not -path "*/.*" \
        -not -name "README.md" \
    | grep -vE "\.($allowed_exts)$")
    
    if [ -z "$bad_files" ]; then
        echo -e "${GREEN}✅ $dir${NC} : Extensions conformes ($allowed_exts)"
    else
        echo -e "${RED}❌ $dir${NC} : Fichiers non autorisés trouvés :"
        echo "$bad_files"
        ERROR_COUNT=$((ERROR_COUNT + 1))
    fi
}


check_extensions "assets" "svg|png|jpg|jpeg|webp|ico"
check_extensions "backend/prisma" "prisma"
check_extensions "backend/src" "ts"
check_extensions "frontend/src/pages" "astro"
check_extensions "frontend/src/styles" "css"


if [ $ERROR_COUNT -eq 0 ]; then
    echo -e "\n${GREEN}✨ Structure validée avec succès !${NC}"
    exit 0
else
    echo -e "\n${RED}⚠️ Erreur : $ERROR_COUNT dossier(s) non conformes.${NC}"
    exit 1
fi