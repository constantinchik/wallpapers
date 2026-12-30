# Draws the wallpaper's still pictures and small GIF previews into docs\previews, for the README.
#   make-previews.ps1                    every mood
#   make-previews.ps1 Space,Meteor       only these
# The page draws exact moments into its canvas in a hidden Edge and hands them to this script over 127.0.0.1. Needs ffmpeg.
# Space is drawn for one fixed night, so that the pictures only change when the scene does.
param([string[]]$Moods,[string]$Out="$PSScriptRoot\docs\previews",[int]$Port=8793,[switch]$NoGif,[switch]$NoStill)
$ErrorActionPreference='Stop'; $web="$PSScriptRoot\wallpaper"; $tmp=Join-Path ([IO.Path]::GetTempPath()) "wallpaper-previews-$PID"
$edge="${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe"; $null=Get-Command ffmpeg
$page=[IO.File]::ReadAllText("$web\index.html")
$all=(Get-Content "$web\palettes.json" -Raw | ConvertFrom-Json).PSObject.Properties
if(-not $Moods){ $Moods=@($all.Name) }
foreach($m in $Moods){ if(@($all.Name) -notcontains $m){ throw "No such mood: $m" } }

# When the still is taken, and the GIF's first second, seconds per frame and frames. The quiet scenes run faster and back again, so that the depth shows
$times=@{ aurora=@(8,8,.16,30,0); meteor=@(6.55,4.9,.1,34,0); space=@(16,8,.5,28,0); fireworks=@(44.6,41.6,.1,40,0); christmas=@(18,14,.12,30,0); halloween=@(28.62,27.6,.1,44,0); colorloop=@(8,0,1,30,0); confetti=@(8,8,.1,36,0); day=@(8,12.1,.85,16,1) }
$plan=foreach($m in $Moods){ $s=$all[$m].Value.scene; if(-not $s){ $s='day' }; $t=$times[$s]; if(-not $t){ $t=@(8,8,.12,30,0) }; @{name=$m;file=($m.ToLower() -replace ' ','-');still=$t[0];from=$t[1];step=$t[2];frames=$t[3];back=$t[4];scene=$s} }

# The page itself, with a fixed size and clock
$driver=@'
<script>
(async () => {
  clearTimeout(timer); next = () => {}; motion = 1; Date.now = () => Date.UTC(2026,11,30,7,33);
  const wait = ms => new Promise(r => setTimeout(r,ms)), tell = (path,body) => fetch(path,{method:'POST',body}), list = PLAN, moods = await (await fetch('palettes.json')).json();
  const at = t => { clock = t; last = 1; draw(1); }, send = (path,type) => new Promise(r => canvas.toBlob(b => tell(path,b).then(r),type,.92));
  try { for (const m of list) { const p = moods[m.name]; now = null; setPalette([p.colors,p.sky,p.scene && 'scene:' + p.scene].filter(Boolean).join(' / ')); fade = 1; lutAt = -1; at(1);
    if (p.scene == 'space') { for (let i = 0; i < 300 && !heavens; i++) await wait(50); heavens.since = -99; }
    if (JOB == 'still') { at(m.still); await send('/save/' + m.file + '-' + (tall ? 'tall' : 'wide') + '.png','image/png'); }
    else for (let i = 0; i < m.frames; i++) { at(m.from + i*m.step); await send('/save/' + m.file + '-' + String(i).padStart(3,'0') + '.png','image/png'); } }
    await tell('/done','ok'); } catch (e) { await tell('/done',String(e.stack || e)); }
})();
</script></body>
'@
function New-Page($w,$h,$job){ $page.Replace('innerWidth',"$w").Replace('innerHeight',"$h").Replace('devicePixelRatio','1').Replace('</body>',$driver.Replace('PLAN',(ConvertTo-Json @($plan) -Compress)).Replace('JOB',"'$job'")) }
$jobs=[ordered]@{}; if(-not $NoStill){ $jobs['wide']=New-Page 2560 1440 'still'; $jobs['tall']=New-Page 1440 2560 'still' }; if(-not $NoGif){ $jobs['gif']=New-Page 960 540 'gif' }

$http=New-Object Net.HttpListener; $http.Prefixes.Add("http://127.0.0.1:$Port/"); $http.Start()
$null=New-Item -ItemType Directory -Force $tmp,$Out; $types=@{'.js'='text/javascript';'.json'='application/json';'.html'='text/html; charset=utf-8'}
try{
  foreach($job in $jobs.Keys){
    $browser=Start-Process $edge -PassThru -WindowStyle Hidden -ArgumentList '--headless=new','--no-first-run','--disable-extensions',"--user-data-dir=`"$tmp\edge`"","http://127.0.0.1:$Port/$job.html"
    $end=(Get-Date).AddSeconds(150); $done=$null
    while(-not $done){
      $next=$http.BeginGetContext($null,$null); while(-not $next.AsyncWaitHandle.WaitOne(500)){ if((Get-Date) -gt $end){ throw "$job took too long" } }
      $c=$http.EndGetContext($next); $path=$c.Request.Url.AbsolutePath.TrimStart('/'); $body=$null
      if($c.Request.HttpMethod -eq 'POST'){
        $m=New-Object IO.MemoryStream; $c.Request.InputStream.CopyTo($m)
        if($path -match '^save/([a-z0-9-]+\.png)$'){ [IO.File]::WriteAllBytes("$tmp\$($matches[1])",$m.ToArray()) } else { $done=[Text.Encoding]::UTF8.GetString($m.ToArray()) }
      }
      elseif($path -eq "$job.html"){ $body=[Text.Encoding]::UTF8.GetBytes($jobs[$job]) }
      elseif($path -match '^[\w-]+\.(js|json)$' -and (Test-Path "$web\$path")){ $body=[IO.File]::ReadAllBytes("$web\$path") }
      else{ $c.Response.StatusCode=404 }
      if($body){ $c.Response.ContentType=$types[[IO.Path]::GetExtension($path)]; $c.Response.OutputStream.Write($body,0,$body.Length) }
      $c.Response.Close()
    }
    if(-not $browser.HasExited){ $null=taskkill /PID $browser.Id /T /F }; Start-Sleep -Milliseconds 700
    if($done -ne 'ok'){ throw "${job}: $done" }
  }
  foreach($m in $plan){ $f=$m.file
    if(-not $NoStill){ foreach($s in 'wide','tall'){ ffmpeg -v error -y -i "$tmp\$f-$s.png" -q:v 3 -pix_fmt yuvj444p "$Out\$f-$s.jpg"; if($LASTEXITCODE){ throw "still $f" } } }
    if(-not $NoGif){ $loop=if($m.back){ 'split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,' }else{ '' }
      $set,$use=if($m.scene -eq 'colorloop'){ '128:stats_mode=single','3:new=1' }elseif($m.scene -eq 'confetti'){ '240:stats_mode=full','5:diff_mode=rectangle' }else{ '96:stats_mode=full','4:diff_mode=rectangle' }   # the rainbow needs new colors in every frame, confetti more of them
      ffmpeg -v error -y -framerate 10 -i "$tmp\$f-%03d.png" -vf "scale=400:225:flags=lanczos,${loop}split[x][y];[x]palettegen=max_colors=$set[p];[y][p]paletteuse=dither=bayer:bayer_scale=$use" "$Out\$f.gif"; if($LASTEXITCODE){ throw "gif $f" } }
    "$($m.name): $((Get-ChildItem $Out -Filter "$f*" | Where-Object{ $_.BaseName -match "^$f(-wide|-tall)?$" } | ForEach-Object{ "$($_.Name) $([Math]::Round($_.Length/1KB)) KB" }) -join ', ')"
  }
} finally { $http.Stop(); if($browser -and -not $browser.HasExited){ $null=taskkill /PID $browser.Id /T /F }; Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue }
