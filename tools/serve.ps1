# Jednoduchý místní server pro vývoj (nic se neinstaluje). Spouští se z .claude/launch.json.
param([int]$Port = 4180, [string]$Dir = 'app')
$root = (Resolve-Path (Join-Path $PSScriptRoot "..\$Dir")).Path
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.json'='application/json'; '.webmanifest'='application/manifest+json'; '.png'='image/png'; '.svg'='image/svg+xml'; '.woff2'='font/woff2'; '.mp3'='audio/mpeg'; '.wav'='audio/wav' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
Write-Output "http://localhost:$Port/"
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $rel = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '') { $rel = 'index.html' }
    $f = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if ($f.StartsWith($root + '\') -and [IO.File]::Exists($f)) {
      $b = [IO.File]::ReadAllBytes($f)
      # Zkušební číslo verze: tools/dev-build.txt nahrazuje __BUILD__ stejně jako při nasazení.
      $stamp = Join-Path $PSScriptRoot 'dev-build.txt'
      if ($f.EndsWith('.js') -and [IO.File]::Exists($stamp)) { $b = [Text.Encoding]::UTF8.GetBytes([Text.Encoding]::UTF8.GetString($b).Replace('__BUILD__', [IO.File]::ReadAllText($stamp).Trim())) }

      $c.Response.ContentType = $types[[IO.Path]::GetExtension($f).ToLower()]
      $c.Response.Headers['Cache-Control'] = 'no-store'
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch { } finally { try { $c.Response.Close() } catch { } }
}
