# Git 编码配置说明

## 问题
在 Windows PowerShell 中使用 Git 提交中文消息时可能出现乱码。

## 已配置的设置

### Git 全局配置
- `core.quotepath=false` - 不转义路径中的非 ASCII 字符
- `i18n.commitencoding=utf-8` - 提交消息使用 UTF-8 编码
- `i18n.logoutputencoding=utf-8` - 日志输出使用 UTF-8 编码
- `gui.encoding=utf-8` - GUI 使用 UTF-8 编码
- `core.autocrlf=false` - 不自动转换换行符

### PowerShell Profile 配置
已更新 PowerShell Profile，每次启动 PowerShell 时会自动设置 UTF-8 编码。

## 使用方法

### 方法 1: 使用修复脚本（推荐）
```powershell
.\fix-commit-msg.ps1 "你的提交消息"
```

### 方法 2: 手动设置环境变量后提交
```powershell
# 设置编码环境变量
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
chcp 65001 | Out-Null
$env:LANG = "zh_CN.UTF-8"

# 然后正常提交
git commit -m "你的提交消息"
```

### 方法 3: 使用文件传递提交消息
```powershell
# 创建 UTF-8 无 BOM 编码的文件
$utf8NoBom = New-Object System.Text.UTF8Encoding $false
[System.IO.File]::WriteAllText("commit-msg.txt", "你的提交消息", $utf8NoBom)

# 使用文件提交
git commit -F commit-msg.txt

# 清理临时文件
Remove-Item commit-msg.txt
```

## 验证配置
```powershell
# 查看 Git 编码配置
git config --list | Select-String -Pattern "i18n|encoding|quotepath"

# 查看提交历史（如果显示乱码，可能是 PowerShell 显示问题，实际存储是正确的）
git log --oneline -5
```

## 注意事项
1. PowerShell 控制台可能仍显示乱码，但 Git 内部存储是正确的
2. 在 GitHub 或其他 Git 客户端中查看时，中文应该正常显示
3. 如果需要在 PowerShell 中正确显示，需要设置正确的字体（如 Consolas 或 Cascadia Code）

## 修复已存在的乱码提交
如果之前的提交消息已经是乱码，可以使用以下方法修复：

```powershell
# 修复最后一次提交
.\fix-commit-msg.ps1 "正确的提交消息"

# 或者使用 git commit --amend
git commit --amend -m "正确的提交消息"
```

## 相关文件
- `setup-git-encoding.ps1` - Git 编码配置脚本
- `fix-commit-msg.ps1` - 修复提交消息的脚本

