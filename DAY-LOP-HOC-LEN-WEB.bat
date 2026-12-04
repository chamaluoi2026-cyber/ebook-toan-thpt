@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================
echo   DUA PHAN LOP HOC (DANG NHAP, DANG KY, LICH HOC) LEN WEB
echo ====================================================
echo.
git config user.email >nul 2>&1 || git config user.email "chamaluoi2026@gmail.com"
git config user.name  >nul 2>&1 || git config user.name "chamaluoi2026-cyber"
echo [1/3] Dang gom cac file thay doi...
git add -A
echo [2/3] Dang tao ban luu (commit)...
git commit -m "Them dang nhap hoc sinh, dang ky ca hoc va lich hoc (Lop Toan Thay The)"
echo [3/3] Dang day len GitHub...
git push -u origin main --progress
echo.
if %ERRORLEVEL% EQU 0 (
  echo [THANH CONG] Da day len GitHub! Vercel se tu dong cap nhat web sau 1-2 phut.
) else (
  echo [LOI] Khong day duoc. Kiem tra mang hoac dang nhap GitHub, roi chay lai file nay.
)
pause
