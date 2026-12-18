@echo off
chcp 65001 >nul
title Tien Ma Ky Tran - choi tren dien thoai
cd /d "%~dp0"
echo.
echo  ===== TIEN MA KY TRAN - CHOI TREN DIEN THOAI =====
echo.
echo  1. Dien thoai va may tinh phai dung CHUNG mot mang Wi-Fi.
echo  2. Mo Safari tren iPhone, go mot trong cac dia chi duoi day:
echo.
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do for /f "tokens=*" %%b in ("%%a") do echo       http://%%b:8800
echo.
echo  3. Neu Windows hoi tuong lua (Firewall), bam "Allow / Cho phep".
echo  4. Giu cua so nay mo khi dang choi. Dong cua so = tat.
echo.
where python >nul 2>nul && (python -m http.server 8800 --bind 0.0.0.0) || (py -m http.server 8800 --bind 0.0.0.0)
pause
