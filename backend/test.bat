@echo off
REM Compiles everything and runs the self-test. No libraries needed.
cd /d "%~dp0"
if not exist out mkdir out
javac -encoding UTF-8 -d out -sourcepath src\main\java;src\test\java src\test\java\com\hydroanalysis\SelfTest.java
if errorlevel 1 exit /b 1
java -cp out com.hydroanalysis.SelfTest
