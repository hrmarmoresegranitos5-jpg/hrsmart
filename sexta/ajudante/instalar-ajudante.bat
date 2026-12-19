@echo off
chcp 65001 >nul
title Sexta-feira - Ajudante do PC (HR Smart)
echo.
echo  ==============================================
echo    Sexta-feira - Ajudante do PC  (HR Smart)
echo  ==============================================
echo.
set "DEST=%LOCALAPPDATA%\SextaAjudante"
if not exist "%DEST%" mkdir "%DEST%"

rem 1) Python (instala pelo winget se faltar)
set "PY="
where pyw >nul 2>nul && set "PY=pyw"
if not defined PY where pythonw >nul 2>nul && set "PY=pythonw"
if not defined PY (
  echo  Instalando o Python ^(so na primeira vez^)...
  winget install -e --id Python.Python.3.12 --scope user --accept-package-agreements --accept-source-agreements
  set "PY=%LOCALAPPDATA%\Programs\Python\Python312\pythonw.exe"
)
set "PYC=%PY:pythonw=python%"
set "PYC=%PYC:pyw=py%"

rem 2) Copia o Ajudante (ao lado deste arquivo ou baixa do site)
if exist "%~dp0sexta-ajudante.py" (
  copy /Y "%~dp0sexta-ajudante.py" "%DEST%\sexta-ajudante.py" >nul
) else (
  echo  Baixando o Ajudante...
  curl -fsSL -o "%DEST%\sexta-ajudante.py" "https://hrsmart.app.br/sexta/ajudante/sexta-ajudante.py"
)
if not exist "%DEST%\sexta-ajudante.py" (
  echo  Nao consegui pegar o arquivo sexta-ajudante.py. Baixe ele e deixe na mesma pasta deste instalador.
  pause & exit /b 1
)

rem 3) Liga sozinho quando o Windows abrir (escondido)
set "INI=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\Sexta-feira Ajudante.vbs"
> "%INI%" echo CreateObject("WScript.Shell").Run """%PY%"" ""%DEST%\sexta-ajudante.py""", 0, False

rem 4) Liga agora e mostra o codigo
start "" "%PY%" "%DEST%\sexta-ajudante.py"
echo.
echo  Pronto! O Ajudante liga sozinho junto com o Windows.
echo.
echo  Cole este CODIGO na Sexta-feira (Ajustes ^> Ajudante do PC):
echo.
"%PYC%" "%DEST%\sexta-ajudante.py" --codigo
echo.
echo  Programas e pastas que ela abre: %APPDATA%\SextaAjudante\config.json
echo.
pause
