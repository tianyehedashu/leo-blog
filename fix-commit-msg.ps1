# 修复 Git 提交消息乱码的脚本
# 使用方法: .\fix-commit-msg.ps1 "新的提交消息"

param(
    [Parameter(Mandatory=$true)]
    [string]$NewMessage
)

# 设置编码
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
chcp 65001 | Out-Null
$env:LANG = "zh_CN.UTF-8"
$env:LC_ALL = "zh_CN.UTF-8"

# 创建 UTF-8 无 BOM 编码的文件
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
$msgFile = Join-Path $PWD "commit-msg-temp.txt"
[System.IO.File]::WriteAllText($msgFile, $NewMessage, $utf8NoBom)

# 使用 git commit --amend
git -c i18n.commitencoding=utf-8 commit --amend -F $msgFile

# 清理临时文件
Remove-Item $msgFile -ErrorAction SilentlyContinue

Write-Host "提交消息已更新！" -ForegroundColor Green
Write-Host "新消息: $NewMessage" -ForegroundColor Yellow

