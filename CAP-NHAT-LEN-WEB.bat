@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================
echo   DANG CAP NHAT EBOOK TOAN THPT LEN GITHUB + VERCEL
echo ====================================================
echo.
git push -u origin main --force --progress
echo.
if %ERRORLEVEL% EQU 0 (
  echo [THANH CONG] Da day code len GitHub! Vercel se tu dong cap nhat sau 1-2 phut.
) else (
  echo [LOI] Khong day duoc code. Vui long kiem tra ket noi mang hoac dang nhap GitHub.
)
pause
