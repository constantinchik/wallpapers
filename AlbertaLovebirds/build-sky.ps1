# Makes wallpaper\sky.js, the real sky for the Space mood. Only needed to rebuild it: the result is in git. Needs ffmpeg; downloads 137 MB.
# Milky Way: Deep Star Maps 2020, NASA/Goddard Space Flight Center Scientific Visualization Studio, from Gaia DR2 (ESA/Gaia/DPAC).
#   Its middle is right ascension 0h, and right ascension grows to the left.
# Stars: Bright Star Catalogue, 5th revised edition (Hoffleit and Warren, Yale), positions for the year 2000.
param([string]$Map,[string]$Catalog,[string]$Out="$PSScriptRoot\wallpaper\sky.js")
$ErrorActionPreference='Stop'; [Net.ServicePointManager]::SecurityProtocol='Tls12'; $ProgressPreference='SilentlyContinue'
Add-Type -TypeDefinition @'
using System; using System.IO; using System.Threading.Tasks;
public static class Sky {
  static byte Byte(double v) { return (byte)Math.Max(0,Math.Min(255,v*255)); }
  // Linear light (planes G, B, R) to something a screen can show: faint parts lifted, colors kept
  public static void Tone(string raw, string rgb, int w, int h) {
    int n = w*h; var all = File.ReadAllBytes(raw); var f = new float[n*3]; Buffer.BlockCopy(all,0,f,0,n*12); all = null;
    var l = new float[n/16]; for (int i = 0; i < l.Length; i++) l[i] = 0.3f*f[2*n+i*16] + 0.6f*f[i*16] + 0.1f*f[n+i*16]; Array.Sort(l);
    double lo = l[(int)(0.12*l.Length)], hi = l[(int)(0.995*l.Length)]; var o = new byte[n*3];
    Parallel.For(0,h,y => { for (int i = y*w; i < y*w+w; i++) { double r = f[2*n+i], g = f[i], b = f[n+i], L = 0.3*r + 0.6*g + 0.1*b, k = L > 0 ? Math.Min(1.1,Math.Pow(Math.Max(0,(L-lo)/(hi-lo)),0.62))/L : 0;
      o[i*3] = Byte(r*k); o[i*3+1] = Byte(g*k); o[i*3+2] = Byte(b*k); } });
    File.WriteAllBytes(rgb,o); }
  // Five numbers per star: direction x, y, z (x = right ascension 0h, z = north pole), magnitude x 100, spectral class x 10 (O = 0 .. M = 60)
  public static string Stars(string catalog) {
    var b = File.ReadAllBytes(catalog); int n = Math.Abs(BitConverter.ToInt32(b,8)); var o = new MemoryStream(); var w = new BinaryWriter(o);
    for (int i = 0; i < n; i++) { int p = 28 + i*32; double ra = BitConverter.ToDouble(b,p+4), dec = BitConverter.ToDouble(b,p+12); short mag = BitConverter.ToInt16(b,p+22); if (ra == 0 && dec == 0) continue;
      int c = "OBAFGKM".IndexOf((char)b[p+20]), sub = b[p+21] - '0'; if (c < 0) { c = 5; sub = 0; } if (sub < 0 || sub > 9) sub = 5;
      foreach (var v in new[]{Math.Cos(dec)*Math.Cos(ra),Math.Cos(dec)*Math.Sin(ra),Math.Sin(dec)}) w.Write((short)Math.Round(v*32767)); w.Write(mag); w.Write((short)(c*10+sub)); }
    return Convert.ToBase64String(o.ToArray()); }
}
'@
$tmp=Join-Path ([IO.Path]::GetTempPath()) "wallpaper-sky-$PID"; New-Item -ItemType Directory -Force $tmp | Out-Null
try{
  if(-not $Map){ $Map="$tmp\map.exr"; Invoke-WebRequest -UseBasicParsing 'https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a004800/a004851/milkyway_2020_8k.exr' -OutFile $Map }
  if(-not $Catalog){ $Catalog="$tmp\stars"; Invoke-WebRequest -UseBasicParsing 'http://tdc-www.harvard.edu/catalogs/BSC5' -OutFile $Catalog }
  ffmpeg -v error -y -i $Map -vf 'scale=6144:3072:flags=area,format=gbrpf32le' -f rawvideo "$tmp\map.raw"; if($LASTEXITCODE){ throw 'ffmpeg could not read the map' }
  [Sky]::Tone("$tmp\map.raw","$tmp\map.rgb",6144,3072)
  ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 6144x3072 -i "$tmp\map.rgb" -q:v 5 "$tmp\map.jpg"; if($LASTEXITCODE){ throw 'ffmpeg could not write the map' }
  [IO.File]::WriteAllText($Out,"sky('data:image/jpeg;base64,$([Convert]::ToBase64String([IO.File]::ReadAllBytes("$tmp\map.jpg")))',`n'$([Sky]::Stars($Catalog))')")
  "$Out $([Math]::Round((Get-Item $Out).Length/1MB,1)) MB"
} finally { Remove-Item -Recurse -Force $tmp }
