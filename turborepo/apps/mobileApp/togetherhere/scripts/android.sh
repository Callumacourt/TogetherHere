#!/usr/bin/env bash
# Wireless Android dev helper.
#
#   scripts/android.sh pair     one-time: pair this machine with the phone
#   scripts/android.sh connect  find the phone over Wi-Fi and connect adb
#   scripts/android.sh build    connect, then build + install the dev client
#   scripts/android.sh start    connect, reverse the Metro port, start Metro
#
# Phone setup (Android 11+): Settings > Developer options > Wireless debugging: ON.
# Phone and computer must be on the same Wi-Fi network.
set -euo pipefail

export ANDROID_HOME="${ANDROID_HOME:-$HOME/Android/Sdk}"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
cd "$(dirname "$0")/.."

has_device() { adb devices | awk 'NR>1 && $2=="device"' | grep -q .; }

# An older system adb (/usr/bin/adb) may own the server without mDNS support;
# restart it with the SDK's adb if so.
ensure_server() {
  adb start-server >/dev/null 2>&1
  if ! adb mdns check >/dev/null 2>&1; then
    adb kill-server >/dev/null 2>&1 || true
    adb start-server >/dev/null 2>&1
  fi
}

connect() {
  ensure_server
  if has_device; then
    echo "adb: device already connected"
    return
  fi
  echo "Looking for phone via mDNS..."
  local svc
  for _ in 1 2 3 4 5; do
    svc=$(adb mdns services 2>/dev/null | awk '/_adb-tls-connect/ {print $NF; exit}')
    [ -n "$svc" ] && break
    sleep 1
  done
  if [ -n "${svc:-}" ]; then
    adb connect "$svc"
  else
    echo "mDNS didn't find the phone. In Wireless debugging, copy the 'IP address & Port' shown at the top."
    read -rp "IP:PORT: " addr
    adb connect "$addr"
  fi
  if has_device; then
    echo "Connected."
  else
    echo "Not connected. If you've never paired this phone, run: npm run android:pair" >&2
    exit 1
  fi
}

pair() {
  ensure_server
  echo "On the phone: Wireless debugging > 'Pair device with pairing code'."
  read -rp "Pairing IP:PORT (from that dialog): " addr
  read -rp "Pairing code: " code
  adb pair "$addr" "$code"
  echo "Paired. Note the connect port differs from the pairing port; connecting now..."
  connect
}

case "${1:-connect}" in
  pair) pair ;;
  connect) connect ;;
  build)
    connect
    npx expo run:android
    ;;
  start)
    connect
    # Lets the phone reach Metro at localhost:8081 even if LAN discovery is flaky
    adb reverse tcp:8081 tcp:8081 || true
    npx expo start --dev-client
    ;;
  *)
    echo "usage: $0 {pair|connect|build|start}" >&2
    exit 1
    ;;
esac
