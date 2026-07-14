@echo off
cd /d "%~dp0"
echo Starting the local production build at http://localhost:3000
echo Keep this window open while you evaluate the site.
node node_modules\next\dist\bin\next start -p 3000
pause
