#!/bin/sh
# Compiles and starts the backend. Usage: ./run.sh [port]
set -e
cd "$(dirname "$0")"
mkdir -p out
javac -encoding UTF-8 -d out -sourcepath src/main/java src/main/java/com/hydroanalysis/Main.java
java -cp out com.hydroanalysis.Main "$@"
