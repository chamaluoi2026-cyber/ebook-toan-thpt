@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================
echo   CAP NHAT TOAN 11 + 12 (CO MAT KHAU) LEN GITHUB + VERCEL
echo ====================================================
echo.
git config user.email >nul 2>&1 || git config user.email "chamaluoi2026@gmail.com"
git config user.name  >nul 2>&1 || git config user.name "chamaluoi2026-cyber"
git config http.postBuffer 524288000
echo [1/3] Dang gom cac file thay doi...
git add -A
echo [2/3] Dang tao ban luu (commit)...
git commit -m "Them Toan 11 va Toan 12: noi dung, loi giai da kiem tra, mat khau tung chu de"
echo [3/3] Dang day len GitHub (lan dau co the mat vai phut vi nhieu anh)...
git push -u origin main --force --progress
echo.
if %ERRORLEVEL% EQU 0 (
  echo [THANH CONG] Da day len GitHub! Vercel se tu dong cap nhat sau vai phut.
) else (
  echo [LOI] Khong day duoc. Kiem tra mang hoac dang nhap GitHub, roi chay lai file nay.
)
pause
