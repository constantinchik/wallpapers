#!/bin/sh
# Builds "Alberta Lovebirds.saver" into macos/build
set -e
cd "$(dirname "$0")"
S="build/Alberta Lovebirds.saver/Contents"
rm -rf build; mkdir -p "$S/MacOS" "$S/Resources"
swiftc -O -swift-version 5 -parse-as-library -module-name AlbertaLovebirds -emit-library -o "$S/MacOS/AlbertaLovebirds" Saver.swift -framework ScreenSaver -framework WebKit
cp -R ../wallpaper "$S/Resources/wallpaper"
cat > "$S/Info.plist" <<P
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleIdentifier</key><string>dev.chiker.AlbertaLovebirds</string>
<key>CFBundleName</key><string>Alberta Lovebirds</string>
<key>CFBundleExecutable</key><string>AlbertaLovebirds</string>
<key>CFBundlePackageType</key><string>BNDL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>CFBundleVersion</key><string>1</string>
<key>NSPrincipalClass</key><string>AlbertaLovebirdsView</string>
</dict></plist>
P
codesign --force --sign - "build/Alberta Lovebirds.saver"
echo "Built in $(pwd)/build"
