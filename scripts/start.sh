#!/usr/bin/env sh

if [ "$PTERODACTYL" = "true" ]; then
    rm -rf /home/container/app
    cp -R /app /home/container/
    base_dir="/home/container/app"
elif [ "$DOCKER" = "true" ]; then
    base_dir="/app"
else
    source="${BASH_SOURCE}"
    base_dir=$(dirname $(dirname "$source"))
fi

echo "Checking environment..."
script=scripts/preinstall
node "$base_dir/$script"

echo "Preparing the database..."
script=scripts/postinstall
node "$base_dir/$script"

echo "Starting..."
script=src/
# exec, so node replaces this shell: `docker stop` and `podman stop` send SIGTERM to the container's main
# process, and a shell (PID 1) would ignore it, leaving the bot to be killed after the stop timeout
exec node "$base_dir/$script"
