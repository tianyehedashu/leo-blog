# Cloudflare CDN 配置文档

## ✅ 已完成配置

1. **域名已添加** - `leodennis.top` 已添加到 Cloudflare
2. **Free 计划已选择**
3. **DNS 服务器已迁移** - Nameservers 已改为 Cloudflare
4. **DNS 记录已配置**：
   - `blog` (A) → 149.28.118.59 - **Proxied**（橙色云朵，走 CDN）
   - `*` (A) → 149.28.118.59 - DNS only（灰色云朵，通配符）
   - `leodennis.top` (A) → 149.28.118.59 - DNS only
   - `www` (A) → 149.28.118.59 - DNS only
5. **Zone ID 已获取** - `6b0179ad530f5d4de37f333ff65c611f`（已填入 `.env`）

## 📋 待完成（可选）

### 创建 API Token（用于自动清除缓存）

1. 访问：https://dash.cloudflare.com/profile/api-tokens
2. 点击 **"Create Token"** → **"Get started"**（自定义 Token）
3. 配置权限：
   - **Resources**: Zone
   - **Permissions**: Cache Purge - **Purge**
   - **Zone Resources**: Include - All zones
4. 创建后立即复制 Token，填入 `.env` 文件

### 配置环境变量

编辑 `.env` 文件：
```ini
CLOUDFLARE_API_TOKEN=你的Token（待创建）
CLOUDFLARE_ZONE_ID=6b0179ad530f5d4de37f333ff65c611f
SITE_DOMAIN=blog.leodennis.top
```

## 🔧 可用脚本

- `check-cloudflare-config.ps1` - 检查配置是否正确
- `purge-cdn-cache.ps1` - 清除 Cloudflare CDN 缓存
- `deploy.ps1` - 自动部署并清除缓存

## 📝 配置说明

- **blog.leodennis.top** 通过 Cloudflare CDN 加速（Proxied）
- **其他子域名**（如 `wd.leodennis.top`）通过通配符 `*` 记录解析，直接访问服务器（DNS only）
- 所有 DNS 记录由 Cloudflare 管理

## ⚠️ 安全提示

Cloudflare 会显示警告："Some of your DNS-only records are exposing IP addresses"。这是正常的，因为只有 `blog` 子域名需要 CDN 加速，其他子域名直接访问服务器。如需隐藏所有 IP，可将所有记录改为 Proxied。

