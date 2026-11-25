#!/bin/sh
# Compiles everything and runs the self-test. No libraries needed.
set -e
cd "$(dirname "$0")"
mkdir -p out
javac -encoding UTF-8 -d out -sourcepath src/main/java:src/test/java src/test/java/com/hydroanalysis/SelfTest.java
java -cp out com.hydroanalysis.SelfTest
