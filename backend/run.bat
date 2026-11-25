@echo off
REM Compiles and starts the backend. Usage: run.bat [port]
cd /d "%~dp0"
if not exist out mkdir out
javac -encoding UTF-8 -d out -sourcepath src\main\java src\main\java\com\hydroanalysis\Main.java
if errorlevel 1 (
  echo.
  echo Compile failed. Is the JDK installed? Check with: javac -version
  exit /b 1
)
java -cp out com.hydroanalysis.Main %*
