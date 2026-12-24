#!/bin/bash
set -e

# Pin both Linux archives from https://nodejs.org/dist/v22.24.0/SHASUMS256.txt
version=v22.24.0
case "$(dpkg --print-architecture)" in
  amd64)
    arch=x64
    sha256=041b90ba23e6cdf953295aa9eb437e4eba1e161eb492d52b63c1860ae428a463
    ;;
  arm64)
    arch=arm64
    sha256=c43161714546e5d65752727747aa2cec49248b03429bc26d406a8c1b097cee85
    ;;
  *)
    echo "Unsupported Node.js architecture: $(dpkg --print-architecture)" >&2
    exit 1
    ;;
esac

archive=$(mktemp)
trap 'rm -f "$archive"' EXIT
curl -fsSL --retry 3 "https://nodejs.org/dist/$version/node-$version-linux-$arch.tar.gz" -o "$archive"
echo "$sha256  $archive" | sha256sum --check
tar -xzf "$archive" -C /usr/local --strip-components=1 --no-same-owner
test "$(node --version)" = "$version"
npm --version
