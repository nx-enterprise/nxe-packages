#!/bin/bash
set -e

pushd /tmp # safely execute scripts from /tmp/scripts

curl -fsSL --retry 3 https://codeload.github.com/ochinchina/supervisord/tar.gz/refs/tags/v0.7.5 -o supervisord.tar.gz
echo "48f89c769f3278a648f1511051c06b0be748b1bab0ce9f17767d74e5c1abe2b1  supervisord.tar.gz" | sha256sum --check
mkdir supervisord
tar -xzf supervisord.tar.gz -C supervisord --strip-components=1
cd supervisord
sed -i 's/Supervisor Status - Multi-Node Manager/NXE Devcontainer Supervisor/g; s/Supervisor Process Manager/NXE Devcontainer Supervisor/g' webgui/index.html
CGO_ENABLED=0 GOOS=linux go build -tags release -o /usr/local/bin/supervisord
rm -Rf /tmp/supervisord /tmp/supervisord.tar.gz

popd
