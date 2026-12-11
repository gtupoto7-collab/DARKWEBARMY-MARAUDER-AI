#!/usr/bin/env bash
set -e

SRC_DIR="${DATA_DIR:-$HOME/DWA_SSD_DATA}"
DEST_BASE="/mnt/c/Users/gtupo/Desktop/DWA_BACKUP"
STAMP="$(date +%Y-%m-%d_%H-%M-%S)"
SNAP_DIR="$DEST_BASE/snapshots/backup_$STAMP"

if [ ! -d "$SRC_DIR" ]; then
  echo "Няма намерена директория за данни: $SRC_DIR"
  exit 1
fi

mkdir -p "$DEST_BASE/latest" "$SNAP_DIR"
cp -a "$SRC_DIR/." "$DEST_BASE/latest/"
cp -a "$SRC_DIR/." "$SNAP_DIR/"

echo "Готово! Бекъпът е записан в:"
echo "  - Последно копие: $DEST_BASE/latest"
echo "  - Моментна снимка: $SNAP_DIR"
