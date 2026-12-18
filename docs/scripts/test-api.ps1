# 光遇身高与装扮出图 API 连通性测试 (PowerShell 版)
# 覆盖 4 个公开接口：/、/img/render、/img/cosmetic/{item}/{outfit_id}、/api/v1/resolve-outfits

[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Net.Http

$OutfitId = "956064331"
$RenderPath = "/img/render?body_id=956064331&bg_x=1920&bg_y=1080&currentHeight_txt=7.00000&scale_txt=1.23456&height_txt=0.5&minHeight_txt=0.2&maxHeight_txt=1.0"

$PublicLines = [ordered]@{
    "CF 保护主线路 (推荐)" = "https://cf-skykid-height-cosmetic-image.vincentzyu233.cn"
    "国内直连备用线路"     = "https://skykid-height-cosmetic-image.vincentzyu233.cn"
}
$Stats = @{ total = 0; ok = 0; fail = 0 }

$Client = New-Object System.Net.Http.HttpClient
$Client.Timeout = [TimeSpan]::FromSeconds(30)
$Client.DefaultRequestHeaders.TryAddWithoutValidation("User-Agent", "Mozilla/5.0") | Out-Null

function Write-Result {
    param($Ok, $Emoji, $Label, $Elapsed, $Detail)
    $script:Stats.total++
    if ($Ok) {
        $script:Stats.ok++
        $tag = "✅ 通过"
    } else {
        $script:Stats.fail++
        $tag = "❌ 失败"
    }
    Write-Host ("  {0}  {1} {2}  ({3:N3}s)" -f $tag, $Emoji, $Label, $Elapsed)
    if ($Detail) {
        foreach ($line in ("$Detail" -split "`n")) {
            Write-Host "    $line"
        }
    }
}

function Invoke-Api {
    param([string]$Method = "GET", [string]$Url, [string]$JsonBody = $null)
    $start = Get-Date
    try {
        if ($Method -eq "POST") {
            $content = New-Object System.Net.Http.StringContent($JsonBody, [Text.Encoding]::UTF8, "application/json")
            $resp = $script:Client.PostAsync($Url, $content).GetAwaiter().GetResult()
        } else {
            $resp = $script:Client.GetAsync($Url).GetAwaiter().GetResult()
        }
        $bytes = $resp.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
        $ctype = ""
        if ($resp.Content.Headers.ContentType) { $ctype = $resp.Content.Headers.ContentType.ToString() }
        return @{
            Status = [int]$resp.StatusCode
            ContentType = $ctype
            Bytes = $bytes
            Elapsed = ((Get-Date) - $start).TotalSeconds
            Error = $null
        }
    } catch {
        return @{
            Status = $null
            ContentType = ""
            Bytes = [byte[]]@()
            Elapsed = ((Get-Date) - $start).TotalSeconds
            Error = $_.Exception.Message
        }
    }
}

function Test-Home {
    param([string]$Base)
    $r = Invoke-Api -Url "$Base/"
    if ($r.Error) { Write-Result $false "🏠" "文档入口" $r.Elapsed $r.Error; return }
    $ok = $r.Status -eq 200 -and $r.ContentType.ToLower().Contains("text/html") -and $r.Bytes.Length -gt 0
    Write-Result $ok "🏠" "文档入口" $r.Elapsed ("HTTP {0}, {1}, {2} bytes" -f $r.Status, $r.ContentType, $r.Bytes.Length)
}

function Test-Render {
    param([string]$Base)
    $r = Invoke-Api -Url "$Base$RenderPath"
    if ($r.Error) { Write-Result $false "🖼️" "渲染 JPEG 图片" $r.Elapsed $r.Error; return }
    $isJpeg = $r.Bytes.Length -ge 2 -and $r.Bytes[0] -eq 0xFF -and $r.Bytes[1] -eq 0xD8
    $ok = $r.Status -eq 200 -and $r.ContentType.ToLower().Contains("image/jpeg") -and $isJpeg
    Write-Result $ok "🖼️" "渲染 JPEG 图片" $r.Elapsed ("HTTP {0}, {1}, {2} bytes" -f $r.Status, $r.ContentType, $r.Bytes.Length)
}

function Test-Cosmetic {
    param([string]$Base)
    $r = Invoke-Api -Url "$Base/img/cosmetic/body/$OutfitId?size=small"
    if ($r.Error) { Write-Result $false "🎨" "装扮缩略图 PNG" $r.Elapsed $r.Error; return }
    $isPng = $r.Bytes.Length -ge 4 -and $r.Bytes[0] -eq 0x89 -and $r.Bytes[1] -eq 0x50 -and $r.Bytes[2] -eq 0x4E -and $r.Bytes[3] -eq 0x47
    $ok = $r.Status -eq 200 -and $r.ContentType.ToLower().Contains("image/png") -and $isPng
    Write-Result $ok "🎨" "装扮缩略图 PNG" $r.Elapsed ("HTTP {0}, {1}, {2} bytes" -f $r.Status, $r.ContentType, $r.Bytes.Length)
}

function Test-Resolve {
    param([string]$Base)
    $body = "{`"items`":{`"body`":`"$OutfitId`"}}"
    $r = Invoke-Api -Method "POST" -Url "$Base/api/v1/resolve-outfits" -JsonBody $body
    if ($r.Error) { Write-Result $false "🏷️" "装扮名称解析" $r.Elapsed $r.Error; return }
    $data = $null
    try {
        $text = [Text.Encoding]::UTF8.GetString($r.Bytes)
        $data = $text | ConvertFrom-Json
    } catch {
        $data = $null
    }
    $ok = $r.Status -eq 200 -and $data -and $data.code -eq 200 -and $data.data
    $detail = "HTTP {0}, code={1}" -f $r.Status, ($data.code)
    if ($data -and $data.data) { $detail += ", body=$($data.data.body)" }
    Write-Result $ok "🏷️" "装扮名称解析" $r.Elapsed $detail
}

function Invoke-Line {
    param([string]$Name, [string]$Base)
    Write-Host ""
    Write-Host ("=" * 60)
    Write-Host "  🚀 $Name"
    Write-Host "  🌐 $Base"
    Write-Host ("=" * 60)
    Test-Home $Base
    Test-Render $Base
    Test-Cosmetic $Base
    Test-Resolve $Base
}

Write-Host ""
Write-Host "测试装扮 ID：$OutfitId"

$override = ""
if ($env:SKYKID_API_BASE) {
    $override = $env:SKYKID_API_BASE.Trim().TrimEnd("/")
}
if ($override) {
    Invoke-Line "自定义线路" $override
} else {
    foreach ($entry in $PublicLines.GetEnumerator()) {
        Invoke-Line $entry.Key $entry.Value
    }
}

$Client.Dispose()

Write-Host ""
Write-Host ("=" * 60)
Write-Host ("  汇总: {0}/{1} 通过，{2} 失败" -f $Stats.ok, $Stats.total, $Stats.fail)
Write-Host ("=" * 60)

if ($Stats.fail -gt 0) { exit 1 } else { exit 0 }
