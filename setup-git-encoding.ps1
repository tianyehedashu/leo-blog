# Git 编码配置脚本
# 在 PowerShell 中运行此脚本以配置正确的 Git 编码

# 设置控制台编码为 UTF-8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
chcp 65001 | Out-Null

# 设置环境变量
$env:LANG = "zh_CN.UTF-8"
$env:LC_ALL = "zh_CN.UTF-8"

# 配置 Git 全局设置
git config --global core.quotepath false
git config --global i18n.commitencoding utf-8
git config --global i18n.logoutputencoding utf-8
git config --global gui.encoding utf-8
git config --global core.autocrlf false

Write-Host "Git 编码配置完成！" -ForegroundColor Green
Write-Host "当前 Git 编码配置：" -ForegroundColor Yellow
git config --list | Select-String -Pattern "i18n|encoding|quotepath|autocrlf"

