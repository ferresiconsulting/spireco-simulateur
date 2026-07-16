@echo off
setlocal
set "NPM=C:\Program Files\nodejs\npm.cmd"
cd /d "%~dp0"

if not exist "%NPM%" (
  echo Node.js est introuvable a l'emplacement attendu :
  echo   %NPM%
  echo Installe Node.js depuis https://nodejs.org puis reessaie.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installation des dependances, premier lancement seulement...
  call "%NPM%" install
  if errorlevel 1 (
    echo.
    echo L'installation a echoue. Voir le message ci-dessus.
    pause
    exit /b 1
  )
)

echo Demarrage du simulateur...
start "" http://localhost:5173
call "%NPM%" run dev

pause
