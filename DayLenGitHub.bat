@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo.
echo  ===== DUA GAME LEN GITHUB (repo rieng tu) =====
echo.
echo  1. Trinh duyet se mo trang tao repo. Dang nhap GitHub neu can,
echo     de ten "tien-ma-ky-tran", chon "Private", KHONG tick them README, bam "Create repository".
start "" "https://github.com/new?name=tien-ma-ky-tran&visibility=private"
echo.
pause
git remote remove origin >nul 2>nul
git remote add origin https://github.com/dat234/tien-ma-ky-tran.git
echo.
echo  2. Dang day code len (neu hien cua so dang nhap GitHub, hay dang nhap)...
git push -u origin main
echo.
echo  Xong! Lan sau chi can chay:  git push
pause
