
Add-Type -AssemblyName System.Drawing

$logoPath = "build/lion-soft-logo.png"

if (!(Test-Path $logoPath)) {
    Write-Host "Lion Soft logo not found!"
    exit
}

$logo = [System.Drawing.Image]::FromFile((Resolve-Path $logoPath))

function New-BrandingImage($width, $height, $output, $sidebar) {
    $bmp = New-Object System.Drawing.Bitmap(
        $width, $height,
        [System.Drawing.Imaging.PixelFormat]::Format24bppRgb
    )

    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.Clear([System.Drawing.Color]::FromArgb(8, 17, 31))
    $g.SmoothingMode = "AntiAlias"
    $g.InterpolationMode = "HighQualityBicubic"

    if ($sidebar) {
        $maxWidth = 140
        $maxHeight = 75
        $ratio = [Math]::Min(
            $maxWidth / $logo.Width,
            $maxHeight / $logo.Height
        )

        $w = [int]($logo.Width * $ratio)
        $h = [int]($logo.Height * $ratio)
        $x = [int](($width - $w) / 2)

        $g.DrawImage($logo, $x, 30, $w, $h)

        $blue = [System.Drawing.Color]::FromArgb(37, 139, 250)
        $pen = New-Object System.Drawing.Pen($blue, 2)
        $g.DrawLine($pen, 25, 125, 139, 125)
        $pen.Dispose()

        $font = New-Object System.Drawing.Font("Arial", 11, [System.Drawing.FontStyle]::Bold)
        $brush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
        $format = New-Object System.Drawing.StringFormat
        $format.Alignment = "Center"

        $g.DrawString("VISION CENTER", $font, $brush, [System.Drawing.RectangleF]::new(5, 145, 154, 25), $format)

        $smallFont = New-Object System.Drawing.Font("Arial", 8)
        $blueBrush = New-Object System.Drawing.SolidBrush($blue)
        $g.DrawString("Developed by", $smallFont, $brush, [System.Drawing.RectangleF]::new(5, 195, 154, 20), $format)
        $g.DrawString("LION SOFT", $font, $blueBrush, [System.Drawing.RectangleF]::new(5, 215, 154, 25), $format)

        $g.DrawString("Software Solutions", $smallFont, $brush, [System.Drawing.RectangleF]::new(5, 250, 154, 20), $format)

        $font.Dispose()
        $smallFont.Dispose()
        $brush.Dispose()
        $blueBrush.Dispose()
        $format.Dispose()
    }
    else {
        $maxWidth = 140
        $maxHeight = 45
        $ratio = [Math]::Min(
            $maxWidth / $logo.Width,
            $maxHeight / $logo.Height
        )

        $w = [int]($logo.Width * $ratio)
        $h = [int]($logo.Height * $ratio)
        $x = [int](($width - $w) / 2)
        $y = [int](($height - $h) / 2)

        $g.DrawImage($logo, $x, $y, $w, $h)
    }

    $bmp.Save($output, [System.Drawing.Imaging.ImageFormat]::Bmp)
    $g.Dispose()
    $bmp.Dispose()
}

New-BrandingImage 150 57 "build/installer-header.bmp" $false
New-BrandingImage 164 314 "build/installer-sidebar.bmp" $true

$logo.Dispose()

Write-Host "Lion Soft installer branding images created successfully!"
