# Count Video 2 prompts
$v2prompts = Get-Content ".\video 2\image_prompts.txt" | Where-Object { $_.Trim() -ne '' }
Write-Host "Video 2 - Total prompts: $($v2prompts.Count)"
Write-Host ""

# Count Video 1 script lines
$v1lines = Get-Content ".\video 1\trust_script_v1.txt" | Where-Object { $_.Trim() -ne '' }
Write-Host "Video 1 - Total script lines: $($v1lines.Count)"
Write-Host ""

# Show Video 1 lines with numbers
Write-Host "=== VIDEO 1 SCRIPT LINES ==="
$i = 1
foreach ($line in $v1lines) {
    $preview = $line.Substring(0, [Math]::Min(100, $line.Length))
    Write-Host ("{0:D3}: {1}" -f $i, $preview)
    $i++
}
