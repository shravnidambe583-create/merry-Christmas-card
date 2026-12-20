@echo off
cd /d "%~dp0"

where python >nul 2>&1
if %errorlevel%==0 (
  echo Starting Merry Christmas site at http://localhost:8000
  start "" "http://localhost:8000"
  python -m http.server 8000
  goto :eof
)

where npx >nul 2>&1
if %errorlevel%==0 (
  echo Starting Merry Christmas site with npx serve...
  npx --yes serve -l 8000 .
  goto :eof
)

echo Neither Python nor Node.js was found. Opening index.html directly...
start "" "%~dp0index.html"
