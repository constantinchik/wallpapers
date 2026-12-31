#!/bin/sh
# Builds the screen saver and installs it for this user. Usage: ./install.sh
set -e
cd "$(dirname "$0")"
./build.sh
mkdir -p "$HOME/Library/Screen Savers"
rm -rf "${HOME:?}/Library/Screen Savers/Alberta Lovebirds.saver"
cp -R "build/Alberta Lovebirds.saver" "$HOME/Library/Screen Savers/"
echo "Installed. Choose Alberta Lovebirds in System Settings, under the screen saver settings"
