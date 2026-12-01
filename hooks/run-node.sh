#!/bin/sh
# VAIS 훅 실행기: 쓸 수 있는 Node(16 이상)를 찾아 훅 스크립트를 실행한다.
# 찾는 순서: VAIS_NODE(직접 지정) → PATH 의 node → nvm·fnm 의 최신 버전 → 흔한 설치 위치.
# 끝내 못 찾으면 실패하지 않고 끝낸다. 세션 시작 훅이면 "안전망 꺼짐" 경고 한 줄을 대신 내보낸다
# (Bash 를 실행할 때마다 "hook failed" 가 뜨지 않게).
# 흔한 설치 위치 목록은 VAIS_NODE_CANDIDATES(공백으로 구분)로 바꿀 수 있다.

MIN_MAJOR=16

usable() {
  [ -n "$1" ] && [ -x "$1" ] || return 1
  "$1" -e "process.exit(+process.versions.node.split('.')[0] >= $MIN_MAJOR ? 0 : 1)" >/dev/null 2>&1
}

newest() {
  # 인자로 받은 경로들 중 버전이 가장 높은 것 (sort -V 가 없으면 이름순)
  list=$(for p in "$@"; do [ -x "$p" ] && printf '%s\n' "$p"; done)
  [ -z "$list" ] && return 0
  best=$(printf '%s\n' "$list" | sort -V 2>/dev/null | tail -n 1)
  [ -z "$best" ] && best=$(printf '%s\n' "$list" | sort | tail -n 1)
  printf '%s' "$best"
}

pick() {
  if usable "$VAIS_NODE"; then printf '%s' "$VAIS_NODE"; return 0; fi
  found=$(command -v node 2>/dev/null)
  if usable "$found"; then printf '%s' "$found"; return 0; fi
  found=$(newest "$HOME/.nvm/versions/node"/v*/bin/node "$HOME/.fnm/node-versions"/v*/installation/bin/node)
  if usable "$found"; then printf '%s' "$found"; return 0; fi
  candidates=${VAIS_NODE_CANDIDATES-"/opt/homebrew/bin/node /usr/local/bin/node /usr/bin/node /snap/bin/node $HOME/.local/bin/node $HOME/n/bin/node $HOME/.volta/bin/node $HOME/.nodenv/shims/node $HOME/.asdf/shims/node"}
  for c in $candidates; do
    if usable "$c"; then printf '%s' "$c"; return 0; fi
  done
  return 1
}

NODE=$(pick)
if [ -n "$NODE" ]; then
  exec "$NODE" "$@"
fi

case "$1" in
  *session-start.js)
    printf '%s' '{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"⚠ VAIS: Node 16 이상을 찾지 못해 훅이 꺼져 있다. 안전망(위험 명령 차단·비밀값 검사)이 동작하지 않는다. 이 사실을 사용자에게 첫 줄에 알리고, node 설치 위치를 PATH 에 넣거나 환경변수 VAIS_NODE=<node 경로> 를 설정하라고 안내한다."}}'
    ;;
esac
echo "VAIS run-node.sh: Node $MIN_MAJOR 이상을 찾지 못함 (훅 건너뜀)" >&2
exit 0
