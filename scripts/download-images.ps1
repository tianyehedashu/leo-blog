# 博客图片下载脚本
# 用于下载外部图片到本地，避免访问问题

$ErrorActionPreference = "Stop"

# 获取项目根目录
$ScriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptPath

# 图片配置 - 实际的图片URL
$ImageConfig = @{
    "google-opal" = @(
        @{
            Url = "https://storage.googleapis.com/gweb-developer-goog-blog-assets/images/Banner_1600_x_476_px_Version_1_Purple_bg.original.png"
            FileName = "banner.png"
        },
        @{
            Url = "https://storage.googleapis.com/gweb-developer-goog-blog-assets/images/Just_Gallery.original.png"
            FileName = "templates.png"
        }
    )
}

function Download-Image {
    param(
        [string]$Url,
        [string]$PostName,
        [string]$FileName
    )
    
    try {
        $outputDir = Join-Path $ProjectRoot "public\images\posts\$PostName"
        $outputPath = Join-Path $outputDir $FileName
        
        # 创建目录
        if (-not (Test-Path $outputDir)) {
            New-Item -ItemType Directory -Path $outputDir -Force | Out-Null
            Write-Host "[+] 创建目录: $outputDir" -ForegroundColor Green
        }
        
        Write-Host "[*] 下载: $Url" -ForegroundColor Cyan
        Write-Host "    保存到: $outputPath" -ForegroundColor Gray
        
        # 下载文件
        $webClient = New-Object System.Net.WebClient
        $webClient.Headers.Add("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36")
        $webClient.DownloadFile($Url, $outputPath)
        
        $fileSize = (Get-Item $outputPath).Length / 1KB
        Write-Host "[+] 完成! 大小: $([math]::Round($fileSize, 2)) KB" -ForegroundColor Green
        return $true
    }
    catch {
        Write-Host "[!] 下载失败: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

function Main {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host "       博客图片下载工具" -ForegroundColor Yellow
    Write-Host "========================================" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "项目根目录: $ProjectRoot" -ForegroundColor Gray
    Write-Host ""
    
    $successCount = 0
    $failCount = 0
    
    foreach ($post in $ImageConfig.Keys) {
        Write-Host ""
        Write-Host "[文章] $post" -ForegroundColor Magenta
        Write-Host ("-" * 40)
        
        foreach ($image in $ImageConfig[$post]) {
            $result = Download-Image -Url $image.Url -PostName $post -FileName $image.FileName
            if ($result) {
                $successCount++
            } else {
                $failCount++
            }
            Write-Host ""
        }
    }
    
    Write-Host "========================================" -ForegroundColor Yellow
    if ($failCount -eq 0) {
        Write-Host "下载完成: 成功 $successCount, 失败 $failCount" -ForegroundColor Green
    } else {
        Write-Host "下载完成: 成功 $successCount, 失败 $failCount" -ForegroundColor Yellow
    }
    Write-Host "========================================" -ForegroundColor Yellow
}

# 执行
Main
