$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.IO.Compression.FileSystem

$source = Split-Path $PSScriptRoot -Parent
$dist = Join-Path $PSScriptRoot 'dist'
$assets = Join-Path $dist 'assets'
$utf8 = [Text.UTF8Encoding]::new($false)
$jpeg = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
$options = [Drawing.Imaging.EncoderParameters]::new(1)
$options.Param[0] = [Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality, [long]83)

function Write-Photo($image, $path, $limit = 1280) {
    $scale = [Math]::Min(1, $limit / [Math]::Max($image.Width, $image.Height))
    $out = [Drawing.Bitmap]::new([int]($image.Width * $scale), [int]($image.Height * $scale))
    $paint = [Drawing.Graphics]::FromImage($out)
    try {
        $paint.Clear([Drawing.Color]::White)
        $paint.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $paint.DrawImage($image, 0, 0, $out.Width, $out.Height)
        $out.Save($path, $jpeg, $options)
    } finally { $paint.Dispose(); $out.Dispose() }
}

function Copy-Photos($files, $id) {
    $folder = Join-Path $assets $id
    [IO.Directory]::CreateDirectory($folder) | Out-Null
    $n = 0
    foreach ($file in $files) {
        $n++
        $image = [Drawing.Image]::FromFile($file.FullName)
        try { Write-Photo $image (Join-Path $folder "$n.jpg") } finally { $image.Dispose() }
        "assets/$id/$n.jpg"
    }
}

function Read-Word($path) {
    $zip = [IO.Compression.ZipFile]::OpenRead($path)
    try {
        $reader = [IO.StreamReader]::new($zip.GetEntry('word/document.xml').Open())
        try { [xml]$xml = $reader.ReadToEnd() } finally { $reader.Dispose() }
        $ns = [Xml.XmlNamespaceManager]::new($xml.NameTable)
        $ns.AddNamespace('w', 'http://schemas.openxmlformats.org/wordprocessingml/2006/main')
        $paragraphs = @($xml.SelectNodes('//w:p[not(ancestor::w:tbl)]', $ns) | ForEach-Object {
            ($_.SelectNodes('.//w:t', $ns).InnerText -join '').Trim()
        } | Where-Object { $_ })
        $rows = @($xml.SelectNodes('(//w:tbl)[1]/w:tr', $ns) | ForEach-Object {
            $cells = @($_.SelectNodes('w:tc', $ns) | ForEach-Object {
                ($_.SelectNodes('.//w:t', $ns).InnerText -join ' ').Trim() -replace '\s+', ' '
            })
            if (($cells | Where-Object { $_ }).Count -gt 1) { ,$cells }
        })
        @{ paragraphs = $paragraphs; rows = $rows }
    } finally { $zip.Dispose() }
}

function Make-Id($value) {
    $ascii = $value.Normalize([Text.NormalizationForm]::FormD) -replace '\p{Mn}', ''
    ($ascii.ToLowerInvariant() -replace '[^a-z0-9]+', '-').Trim('-')
}

$categoryFolders = [ordered]@{
    estampado = 'CENTRO DE ESTAMPADO'
    plegado = 'CENTROS DE PLEGADO'
    corte = 'CORTE LASER'
    soldadura = 'SOLDADORAS LASER'
}
$products = @(foreach ($category in $categoryFolders.Keys) {
    $group = Join-Path $source "LFTK\EQUIPOS\$($categoryFolders[$category])"
    foreach ($folder in Get-ChildItem -LiteralPath $group -Directory | Sort-Object Name) {
        $id = Make-Id $folder.Name
        $file = Get-ChildItem -LiteralPath $folder.FullName -Filter '*.docx' | Where-Object Name -NotLike '~*' | Select-Object -First 1
        $word = Read-Word $file.FullName
        $photos = @(Get-ChildItem -LiteralPath $folder.FullName -Filter '*.jpg' -Recurse | Sort-Object { [int]$_.BaseName })
        $rows = if ($id -eq 'maquina-de-corte-laser-de-doble-fuente') { @() } else { @($word.rows) }
        [ordered]@{ id = $id; category = $category; title = $word.paragraphs[0]; photos = @(Copy-Photos $photos $id); rows = @($rows) }
    }
})

$luke = @(Copy-Photos @(Get-ChildItem -LiteralPath (Join-Path $source 'LUKE\IMAGENES') -Filter '*.jpg' | Sort-Object { [int]$_.BaseName }) 'luke')
$wu = @(Copy-Photos @(Get-ChildItem -LiteralPath (Join-Path $source 'WU\IMAGENES') -Filter '*.jpg' | Sort-Object { [int]$_.BaseName }) 'inyeccion')
$best = Get-ChildItem -LiteralPath (Join-Path $source 'BEST LASER') -Filter '*cabina*.docx' | Where-Object Name -NotLike '~*' | Select-Object -First 1
$extraDocs = @($best, (Get-Item -LiteralPath (Join-Path $source 'TINA YANG TERMOCUPLAS\PICTURE.docx')))
$extraIds = @('cabina', 'termocuplas')
for ($i = 0; $i -lt $extraDocs.Count; $i++) {
    $zip = [IO.Compression.ZipFile]::OpenRead($extraDocs[$i].FullName)
    try {
        $number = 0
        $directory = Join-Path $assets $extraIds[$i]
        [IO.Directory]::CreateDirectory($directory) | Out-Null
        foreach ($entry in $zip.Entries | Where-Object FullName -Match '^word/media/.+\.(jpe?g|png)$') {
            $stream = $entry.Open()
            try {
                $image = [Drawing.Image]::FromStream($stream)
                try { $number++; Write-Photo $image (Join-Path $directory "$number.jpg") } finally { $image.Dispose() }
            } finally { $stream.Dispose() }
        }
    } finally { $zip.Dispose() }
}

Copy-Item -LiteralPath (Join-Path $source 'PUMAS\puma solo.jpg') -Destination (Join-Path $assets 'marca-puma.jpg') -Force
$payload = [ordered]@{ products = $products; luke = $luke.Count; wu = $wu.Count; cabina = @(Get-ChildItem (Join-Path $assets 'cabina') -Filter '*.jpg').Count }
[IO.File]::WriteAllText((Join-Path $dist 'inventory.js'), ('window.pumaInventory = ' + ($payload | ConvertTo-Json -Depth 10 -Compress) + ';'), $utf8)
"$($products.Count) fichas LFTK, $($luke.Count) fotos LUKE, $($wu.Count) fotos WU"
