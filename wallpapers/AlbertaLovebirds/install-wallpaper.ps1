# Shows the animated wallpaper on every monitor. Needs Lively (installer version, running). Run again after changing anything in wallpaper\: Lively gets a copy.
$ErrorActionPreference='Stop'
$exe=(Get-Process Lively -ErrorAction SilentlyContinue|Select-Object -First 1).Path; if(-not $exe){ throw 'Start Lively and run this again.' }
$to="$env:LOCALAPPDATA\Lively Wallpaper\Library\wallpapers\mood-lakeside"; New-Item -ItemType Directory -Force $to | Out-Null; Copy-Item "$PSScriptRoot\wallpaper\*" $to -Force -Exclude landscape-preview.html
Add-Type -AssemblyName System.Windows.Forms
Start-Process $exe -Wait -ArgumentList 'closewp','--monitor','-1'; Start-Sleep 2
foreach($m in 1..[Windows.Forms.Screen]::AllScreens.Count){ Start-Process $exe -Wait -ArgumentList 'setwp','--file',"`"$to`"",'--monitor',$m; Start-Sleep 5 }
'Installed'
