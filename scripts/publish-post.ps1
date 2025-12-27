# PowerShell 脚本：通过 API 发布文章
# 使用方法: .\scripts\publish-post.ps1 -Title "标题" -Content "内容.md" [-ImagePath "图片路径"]

param(
    [Parameter(Mandatory=$true)]
    [string]$Title,
    
    [Parameter(Mandatory=$true)]
    [string]$ContentFile,
    
    [string]$Description = "",
    [string]$ImagePath = "",
    [string[]]$Tags = @(),
    [switch]$Featured,
    [switch]$Draft,
    [switch]$Deploy
)

$ErrorActionPreference = "Stop"

# 配置
$API_URL = "http://localhost:3001"

# 从 .env 文件读取 API Key
$envFile = Join-Path (Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)) ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match "^BLOG_API_KEY=(.+)$") {
            $API_KEY = $matches[1]
        }
    }
}

if (-not $API_KEY) {
    Write-Host "✗ 未找到 BLOG_API_KEY，请在 .env 文件中配置" -ForegroundColor Red
    exit 1
}

Write-Host "╔══════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║              通过 API 发布文章                    ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# 生成 slug
function ConvertTo-Slug {
    param([string]$Text)
    $slug = $Text.ToLower()
    $slug = $slug -replace '[^\w\s-]', ''
    $slug = $slug -replace '[\s_]+', '-'
    $slug = $slug -replace '-+', '-'
    $slug = $slug -replace '^-|-$', ''
    return $slug.Substring(0, [Math]::Min($slug.Length, 50))
}

$slug = ConvertTo-Slug -Text $Title

# 读取内容文件
if (-not (Test-Path $ContentFile)) {
    Write-Host "✗ 内容文件不存在: $ContentFile" -ForegroundColor Red
    exit 1
}

$content = Get-Content $ContentFile -Raw -Encoding UTF8

# 如果没有提供描述，从内容中提取
if (-not $Description) {
    # 移除 Markdown 语法，取前 150 字符
    $plainText = $content -replace '#+\s+', '' -replace '!\[.*?\]\(.*?\)', '' -replace '\[([^\]]+)\]\([^)]+\)', '$1' -replace '[*_`~]', '' -replace '```[\s\S]*?```', ''
    $Description = $plainText.Substring(0, [Math]::Min($plainText.Length, 150)).Trim() + "..."
}

# 步骤 1: 上传图片（如果有）
$heroImage = ""
if ($ImagePath -and (Test-Path $ImagePath)) {
    Write-Host "📷 上传图片..." -ForegroundColor Yellow
    
    $boundary = [System.Guid]::NewGuid().ToString()
    $LF = "`r`n"
    
    $imageBytes = [System.IO.File]::ReadAllBytes($ImagePath)
    $imageFileName = Split-Path $ImagePath -Leaf
    
    $bodyLines = @(
        "--$boundary",
        "Content-Disposition: form-data; name=`"image`"; filename=`"$imageFileName`"",
        "Content-Type: application/octet-stream$LF",
        ""
    )
    
    $bodyStart = [System.Text.Encoding]::UTF8.GetBytes(($bodyLines -join $LF))
    $bodyEnd = [System.Text.Encoding]::UTF8.GetBytes("$LF--$boundary$LF" + "Content-Disposition: form-data; name=`"postSlug`"$LF$LF$slug$LF" + "Content-Disposition: form-data; name=`"filename`"$LF$LF" + "banner$LF--$boundary--$LF")
    
    $body = New-Object byte[] ($bodyStart.Length + $imageBytes.Length + $bodyEnd.Length)
    [System.Buffer]::BlockCopy($bodyStart, 0, $body, 0, $bodyStart.Length)
    [System.Buffer]::BlockCopy($imageBytes, 0, $body, $bodyStart.Length, $imageBytes.Length)
    [System.Buffer]::BlockCopy($bodyEnd, 0, $body, $bodyStart.Length + $imageBytes.Length, $bodyEnd.Length)
    
    try {
        $imageResponse = Invoke-RestMethod -Uri "$API_URL/api/images/upload" `
            -Method POST `
            -Headers @{
                "Authorization" = "Bearer $API_KEY"
                "Content-Type" = "multipart/form-data; boundary=$boundary"
            } `
            -Body $body
        
        if ($imageResponse.success) {
            $heroImage = $imageResponse.data.path
            Write-Host "✓ 图片上传成功: $heroImage" -ForegroundColor Green
        }
    } catch {
        Write-Host "⚠ 图片上传失败: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

# 步骤 2: 创建文章
Write-Host "📝 创建文章..." -ForegroundColor Yellow

$postData = @{
    title = $Title
    description = $Description
    content = $content
    slug = $slug
    tags = $Tags
    featured = $Featured.IsPresent
    draft = $Draft.IsPresent
}

if ($heroImage) {
    $postData.heroImage = $heroImage
}

try {
    $response = Invoke-RestMethod -Uri "$API_URL/api/posts" `
        -Method POST `
        -Headers @{
            "Authorization" = "Bearer $API_KEY"
            "Content-Type" = "application/json; charset=utf-8"
        } `
        -Body ([System.Text.Encoding]::UTF8.GetBytes((ConvertTo-Json $postData -Depth 10)))
    
    if ($response.success) {
        Write-Host ""
        Write-Host "✓ 文章创建成功！" -ForegroundColor Green
        Write-Host ""
        Write-Host "  Slug: $($response.data.slug)" -ForegroundColor White
        Write-Host "  文件: $($response.data.filePath)" -ForegroundColor White
        Write-Host "  URL:  $($response.data.url)" -ForegroundColor White
        Write-Host "  阅读时间: $($response.data.readingTime) 分钟" -ForegroundColor White
    }
} catch {
    Write-Host "✗ 创建文章失败: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

# 步骤 3: 构建和部署
if ($Deploy -and -not $Draft) {
    Write-Host ""
    Write-Host "🚀 构建和部署..." -ForegroundColor Yellow
    
    try {
        $buildResponse = Invoke-RestMethod -Uri "$API_URL/api/build" `
            -Method POST `
            -Headers @{
                "Authorization" = "Bearer $API_KEY"
                "Content-Type" = "application/json"
            } `
            -Body '{"deploy": true, "purgeCache": true}'
        
        if ($buildResponse.success) {
            Write-Host "✓ 部署成功！" -ForegroundColor Green
        }
    } catch {
        Write-Host "⚠ 部署失败: $($_.Exception.Message)" -ForegroundColor Yellow
    }
}

Write-Host ""
Write-Host "完成！" -ForegroundColor Green

