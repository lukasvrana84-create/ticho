# Vytvoří ikony aplikace (fialovo-růžový přechod, bílé soustředné kruhy dechu a vlnka zvuku).
Add-Type -AssemblyName System.Drawing
$out = Join-Path $PSScriptRoot '..\app\icons'
New-Item -ItemType Directory -Force $out | Out-Null
foreach ($s in 180, 192, 512) {
  $b = New-Object System.Drawing.Bitmap $s, $s
  $g = [System.Drawing.Graphics]::FromImage($b)
  $g.SmoothingMode = 'AntiAlias'
  $r = New-Object System.Drawing.Rectangle 0, 0, $s, $s
  $br = New-Object System.Drawing.Drawing2D.LinearGradientBrush $r, ([System.Drawing.Color]::FromArgb(255, 123, 77, 255)), ([System.Drawing.Color]::FromArgb(255, 255, 143, 171)), 60
  $g.FillRectangle($br, $r)
  $c = $s / 2
  foreach ($k in @(@(0.34, 60), @(0.25, 90), @(0.16, 140))) {
    $rad = $s * $k[0]
    $fill = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb($k[1], 255, 255, 255))
    $g.FillEllipse($fill, $c - $rad, $c - $rad, 2 * $rad, 2 * $rad)
  }
  $pen = New-Object System.Drawing.Pen ([System.Drawing.Color]::White), ($s * 0.035)
  $pen.StartCap = 'Round'; $pen.EndCap = 'Round'
  $w = $s * 0.2; $y = $c
  $pts = for ($i = 0; $i -le 40; $i++) { $t = $i / 40; New-Object System.Drawing.PointF (($c - $w + 2 * $w * $t), ($y + [Math]::Sin($t * 2 * [Math]::PI) * $s * 0.05)) }
  $g.DrawCurve($pen, [System.Drawing.PointF[]]$pts)
  $b.Save((Join-Path $out "icon-$s.png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $b.Dispose()
}
"hotovo"
