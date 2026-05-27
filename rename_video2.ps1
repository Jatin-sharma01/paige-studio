$promptFile = ".\video 2\image_prompts.txt"
$imageDir   = ".\video 2\flow-images"
$missingLog = @()

$prompts = Get-Content $promptFile | Where-Object { $_.Trim() -ne '' }
Write-Host "Total prompts: $($prompts.Count)"
Write-Host ""

function Make-Slug($text) {
    $text = $text -replace '^A crude, MS Paint style drawing\. ', ''
    if ($text -match '^(.*?)\. Drawn by') { $text = $Matches[1] }
    elseif ($text -match '^(.*?)\. Dont USE') { $text = $Matches[1] }
    $text = $text -replace '\[noesis\]', 'noesis'
    $text = $text.ToLower()
    $text = $text -replace '[^a-z0-9\s]', ''
    $text = $text.Trim() -replace '\s+', '_'
    if ($text.Length -gt 60) {
        $text = $text.Substring(0, 60) -replace '_[^_]*$', ''
    }
    return $text
}

$i = 1
foreach ($prompt in $prompts) {
    $num     = "{0:D3}" -f $i
    $ext     = ".jpg"
    $srcPath = Join-Path $imageDir "$num$ext"

    if (-not (Test-Path $srcPath)) {
        $msg = "MISSING $num"
        $missingLog += $msg
        Write-Host "SKIP (no image): $num" -ForegroundColor Yellow
        $i++
        continue
    }

    $slug    = Make-Slug $prompt
    $newName = "${num}_${slug}${ext}"
    $dstPath = Join-Path $imageDir $newName

    Rename-Item -Path $srcPath -NewName $newName
    Write-Host "OK: $num -> $newName" -ForegroundColor Green

    $i++
}

Write-Host ""
Write-Host "=== MISSING IMAGES ===" -ForegroundColor Cyan
foreach ($m in $missingLog) { Write-Host $m -ForegroundColor Yellow }
Write-Host "Done."
