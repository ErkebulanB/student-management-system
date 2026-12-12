#!/bin/sh
set -eu
base="$PWD/data/sql-bin/usr"
export LD_LIBRARY_PATH="$base/lib/x86_64-linux-gnu"
dir="$PWD/data/lab-sql"
socket="$dir/mysql.sock"
umask 077
mkdir -p "$dir" data/lab-mongo
if [ ! -d "$dir/mysql" ]; then
  "$base/bin/mariadb-install-db" --no-defaults --basedir="$base" --datadir="$dir" --skip-test-db
fi
"$base/sbin/mariadbd" --no-defaults --basedir="$base" --datadir="$dir" --skip-networking --socket="$socket" --pid-file="$dir/mysql.pid" &
sql=$!
mongod --dbpath data/lab-mongo --bind_ip 127.0.0.1 --port 27027 --logpath data/lab-mongo/log &
mongo=$!
trap 'kill "$sql" "$mongo" 2>/dev/null || true' EXIT
trap 'exit' INT TERM
sleep 3
"$base/bin/mariadb" --no-defaults --socket="$socket" -e 'CREATE DATABASE IF NOT EXISTS sms_labs CHARACTER SET utf8mb4;'
wait
