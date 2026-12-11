#!/usr/bin/env bash
set -e

APP_DIR="/mnt/c/Users/gtupo/DARKWEBARMY-MARAUDER"
PORT="1455"
BIND="127.0.0.1"
PID_FILE="/tmp/darkwebarmy_${PORT}.pid"
LOG_FILE="/tmp/darkwebarmy_${PORT}.log"
ONION_FILE="/var/lib/tor/darkwebarmy/hostname"

start_server() {
  if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "[OK] Сървърът вече работи на http://${BIND}:${PORT} (PID: $(cat "$PID_FILE"))"
    return 0
  fi

  cd "$APP_DIR"
  nohup python3 -m http.server "$PORT" --bind "$BIND" > "$LOG_FILE" 2>&1 &
  echo $! > "$PID_FILE"
  sleep 1

  if kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "[OK] Стартиран на http://${BIND}:${PORT} (PID: $(cat "$PID_FILE"))"
  else
    echo "[ERR] Неуспешен старт. Виж лога: $LOG_FILE"
    exit 1
  fi
}

stop_server() {
  if [ -f "$PID_FILE" ]; then
    PID=$(cat "$PID_FILE")
    if kill -0 "$PID" 2>/dev/null; then
      kill "$PID"
      echo "[OK] Сървърът (PID: $PID) е спрян."
    fi
    rm -f "$PID_FILE"
  else
    pkill -f "http.server ${PORT}" 2>/dev/null || true
    echo "[OK] Процесите на порт ${PORT} са изчистени."
  fi
}

status_server() {
  if [ -f "$PID_FILE" ] && kill -0 "$(cat "$PID_FILE")" 2>/dev/null; then
    echo "[ACTIVE] Сървърът работи на http://${BIND}:${PORT} (PID: $(cat "$PID_FILE"))"
  else
    echo "[STOPPED] Сървърът не работи."
  fi

  if [ -r "$ONION_FILE" ]; then
    echo "[ONION] Адрес: http://$(cat "$ONION_FILE")"
  else
    echo "[ONION] Изпълни: sudo cat $ONION_FILE"
  fi
}

case "${1:-start}" in
  start)
    start_server
    status_server
    ;;
  stop)
    stop_server
    ;;
  restart)
    stop_server
    sleep 1
    start_server
    status_server
    ;;
  status)
    status_server
    ;;
  *)
    echo "Използване: ./darkwebarmy.sh {start|stop|restart|status}"
    exit 1
    ;;
esac
