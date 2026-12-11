#!/usr/bin/env bash
set -e

APP_DIR="$(cd "$(dirname "$0")" && pwd)"
PM2_APP="darkwebarny-1634"
ONION_DIR="/var/lib/tor/darkwebarny_onion"
SOCKS_PORT="9052"

cd "$APP_DIR"

cmd="${1:-status}"

show_status() {
  echo "=== GIT ==="
  git rev-parse --short HEAD
  git status -s
  echo "=== PM2 ==="
  pm2 jlist 2>/dev/null | grep -o '"name":"[^"]*"' || pm2 list
  echo "=== LOCAL 1634 ==="
  curl -I -s --max-time 5 http://127.0.0.1:1634/ | head -n 5 || true
  echo "=== ONION ==="
  sudo cat "$ONION_DIR/hostname" 2>/dev/null || true
}

restart_tor_1to1() {
  sudo pkill -9 -x tor 2>/dev/null || true
  sleep 1
  sudo mkdir -p "$ONION_DIR"
  sudo chown -R debian-tor:debian-tor "$ONION_DIR"
  sudo chmod 700 "$ONION_DIR"
  sudo -u debian-tor tor -f /etc/tor/torrc --SocksPort "$SOCKS_PORT" --RunAsDaemon 1
  sleep 2
}

case "$cmd" in
  status)
    show_status
    ;;
  apply)
    pm2 restart "$PM2_APP" --update-env
    restart_tor_1to1
    show_status
    ;;
  push)
    git add -A
    msg="${2:-update block 1:1}"
    git commit -m "$msg" || true
    git push origin main
    pm2 restart "$PM2_APP" --update-env
    restart_tor_1to1
    show_status
    ;;
  *)
    echo "Izpolzvai: ./sync-1to1.sh [status|apply|push \"saobshtenie\"]"
    exit 1
    ;;
esac
