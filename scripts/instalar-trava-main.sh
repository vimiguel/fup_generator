#!/bin/sh
# Instala uma trava local que recusa push direto para a branch main.
# Vale só neste computador. Clone novo do repositório: rode de novo.
# Uso: sh scripts/instalar-trava-main.sh

set -e
HOOK=".git/hooks/pre-push"

if [ ! -d ".git" ]; then
  echo "Rode na raiz do repositório (pasta com .git)."
  exit 1
fi

cat > "$HOOK" <<'EOF'
#!/bin/sh
# Trava: nada vai para a main sem PR.
while read local_ref local_sha remote_ref remote_sha; do
  if [ "$remote_ref" = "refs/heads/main" ]; then
    echo "Push direto na main bloqueado. Use uma branch spec-NNN e abra um PR."
    exit 1
  fi
done
exit 0
EOF

chmod +x "$HOOK"
echo "Trava instalada em $HOOK"
