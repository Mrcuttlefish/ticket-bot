#!/usr/bin/env bash
# Runs a built bot image against a fake Discord and loads its dashboard in headless Chromium.
# Usage: scripts/smoke/run.sh [image]   (default ticket-bot:smoke)
# Needs docker or podman, openssl, node, the repo's node_modules (for ws) and playwright with Chromium.
# SMOKE_ENGINE picks the container engine: docker (default) or podman (rootful or rootless).
# SMOKE_EXTRA_CA adds a CA for the bot to trust; SMOKE_DOCKER_ARGS adds arguments to the bot's `run` (e.g. a proxy for Prisma's download).
# Besides the dashboard, it checks that the image's healthcheck passes and that the bot stops cleanly on SIGTERM.
set -euo pipefail

IMAGE="${1:-ticket-bot:smoke}"
ENGINE="${SMOKE_ENGINE:-docker}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"
PORT="${SMOKE_PORT:-8169}"
FAKE="ticket-smoke-discord-$$"
BOT="ticket-smoke-bot-$$"
SMOKE_USER=100000000000000002 # the fake Discord's user (fake-discord.js), made a superuser below

cleanup() {
	status=$?
	if [ "$status" -ne 0 ]; then
		echo "::group::bot logs"; "$ENGINE" logs "$BOT" 2>&1 | tail -200 || true; echo "::endgroup::"
		echo "::group::fake Discord logs"; "$ENGINE" logs "$FAKE" 2>&1 | tail -200 || true; echo "::endgroup::"
	fi
	"$ENGINE" rm -f "$BOT" "$FAKE" >/dev/null 2>&1 || true
	rm -rf "$TMP"
	exit "$status"
}
trap cleanup EXIT

"$ENGINE" --version

# a CA the bot trusts, and a certificate for the Discord hosts
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj '/CN=smoke CA' \
	-keyout "$TMP/ca.key" -out "$TMP/ca.pem" 2>/dev/null
openssl req -newkey rsa:2048 -nodes -subj '/CN=discord.com' \
	-keyout "$TMP/key.pem" -out "$TMP/cert.csr" 2>/dev/null
printf 'subjectAltName=DNS:discord.com,DNS:discordapp.com,DNS:gateway.discord.gg,DNS:cdn.discordapp.com\n' > "$TMP/ext"
openssl x509 -req -in "$TMP/cert.csr" -CA "$TMP/ca.pem" -CAkey "$TMP/ca.key" -CAcreateserial \
	-days 1 -extfile "$TMP/ext" -out "$TMP/cert.pem" 2>/dev/null
# the bot trusts the fake's CA, plus SMOKE_EXTRA_CA if set (e.g. a proxy's CA)
cat "$TMP/ca.pem" ${SMOKE_EXTRA_CA:+"$SMOKE_EXTRA_CA"} > "$TMP/trust.pem"
chmod 755 "$TMP"
chmod 644 "$TMP"/*.pem

# fully qualified image names: Podman doesn't guess a registry for short names
"$ENGINE" run -d --name "$FAKE" -p 127.0.0.1:443:443 \
	-v "$ROOT/scripts/smoke:/smoke:ro" -v "$ROOT/node_modules:/node_modules:ro" -v "$TMP:/certs:ro" \
	"${SMOKE_NODE_IMAGE:-docker.io/library/node:22-alpine}" node /smoke/fake-discord.js /certs/cert.pem /certs/key.pem >/dev/null

# shellcheck disable=SC2086
"$ENGINE" run -d --name "$BOT" --network host \
	--add-host discord.com:127.0.0.1 --add-host discordapp.com:127.0.0.1 \
	--add-host gateway.discord.gg:127.0.0.1 --add-host cdn.discordapp.com:127.0.0.1 \
	-v "$TMP/trust.pem:/smoke-ca.pem:ro" -e NODE_EXTRA_CA_CERTS=/smoke-ca.pem \
	-e DB_PROVIDER=sqlite -e DISCORD_SECRET=smoke -e DISCORD_TOKEN=smoke.token.value \
	-e ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef \
	-e HTTP_EXTERNAL="http://127.0.0.1:$PORT" -e HTTP_PORT="$PORT" -e SUPER="$SMOKE_USER" \
	${SMOKE_DOCKER_ARGS:-} "$IMAGE" >/dev/null

echo "Waiting for the bot to log in to the fake Discord and start its web server..."
for _ in $(seq 1 90); do
	if curl -fs "http://127.0.0.1:$PORT/status" >/dev/null; then break; fi
	if [ "$("$ENGINE" inspect -f '{{.State.Running}}' "$BOT")" != true ]; then echo "The bot stopped"; exit 1; fi
	sleep 2
done
curl -fs "http://127.0.0.1:$PORT/status" >/dev/null || { echo "The web server didn't start"; exit 1; }
"$ENGINE" logs "$BOT" 2>&1 | grep -E 'Discord Tickets v|Connected to Discord' || true

node "$ROOT/scripts/smoke/dashboard.cjs" "http://127.0.0.1:$PORT"

# superusers rank above every server's owner, so the bot names them when it starts
# (the log is read from a file: with pipefail, `logs | grep -q` fails when grep stops reading before the end)
named="SUPER makes smoke-admin ($SMOKE_USER) a superuser"
for _ in $(seq 1 15); do
	"$ENGINE" logs "$BOT" > "$TMP/bot.log" 2>&1 || true
	grep -qF "$named" "$TMP/bot.log" && break
	sleep 1
done
grep -qF "$named" "$TMP/bot.log" || { echo "The bot didn't name its superuser"; exit 1; }
echo "The bot named its superuser"

# The image's HEALTHCHECK must survive the build and run. Podman drops it from OCI-format images
# (build with `--format docker`), and without systemd it doesn't run checks on a timer, so run one now.
echo "Checking the image's healthcheck..."
if [ "$ENGINE" = podman ]; then
	"$ENGINE" healthcheck run "$BOT" || { echo "The healthcheck failed or the image has none"; exit 1; }
else
	for _ in $(seq 1 30); do
		health="$("$ENGINE" inspect -f '{{if .State.Health}}{{.State.Health.Status}}{{else}}none{{end}}' "$BOT")"
		if [ "$health" = healthy ] || [ "$health" = none ] || [ "$health" = unhealthy ]; then break; fi
		sleep 2
	done
	[ "$health" = healthy ] || { echo "Health status: $health"; exit 1; }
fi
echo "Healthcheck passed"

# console commands must work without attaching to the bot's stdin (Podman Desktop, Portainer, systemd, ...)
echo "Publishing the commands with \`tickets commands publish\`..."
"$ENGINE" exec "$BOT" tickets commands publish > "$TMP/publish.log" 2>&1 || true
cat "$TMP/publish.log"
grep -qE 'Published [0-9]+ commands' "$TMP/publish.log" || { echo "\`tickets commands publish\` didn't publish the commands"; exit 1; }

# `stop` sends SIGTERM and waits 10 s before killing the container. Node must get the signal (the start
# script execs it) and exit by itself, with status 0.
echo "Stopping the bot..."
start=$(date +%s)
"$ENGINE" stop -t 10 "$BOT" >/dev/null
took=$(( $(date +%s) - start ))
code="$("$ENGINE" inspect -f '{{.State.ExitCode}}' "$BOT")"
echo "Stopped in ${took}s with exit code $code"
if [ "$took" -ge 9 ] || [ "$code" != 0 ]; then
	echo "The bot didn't shut down on SIGTERM (it was killed after the timeout)"
	exit 1
fi
"$ENGINE" logs "$BOT" 2>&1 | grep -q 'Received SIGTERM' || { echo "The bot never logged SIGTERM"; exit 1; }
echo "Smoke test passed"
