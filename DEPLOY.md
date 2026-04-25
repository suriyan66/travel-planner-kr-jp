# 🚀 一键部署让朋友扫码访问

你当前的网页在 **你本地电脑**，朋友打不开。需要部署到公网，免费，3 分钟搞定。

---

## ⭐ 最推荐：运行一键部署脚本（2 分钟）

在终端运行：

```bash
cd /Users/sheayan/CodeBuddy/20260424160424
bash deploy.sh
```

脚本会自动：
1. ✅ 检查 Node.js（没装会提示装）
2. ✅ 自动安装 Vercel CLI（首次用）
3. ✅ 引导你登录 Vercel（选 GitHub 登录最快）
4. ✅ 部署到 `https://xxx.vercel.app`
5. ✅ 打印出专属网址

**首次登录提示**：
- 选择 Continue with GitHub → 浏览器自动打开 → 授权 → 回到终端按回车
- 问 Set up and deploy → Y
- 问 Which scope → 选自己的账号
- 问 Link to existing project → N（新建）
- 问 What's your project's name → 直接回车用默认名
- 问 In which directory → 直接回车（当前目录）
- 其他一路默认回车

---

## 备选方案 1：网页拖拽部署（零命令，最简单）

1. 打开 https://vercel.com/new
2. 用 GitHub 账号登录（没有注册一个，2分钟）
3. 选择 **"Deploy without a Git Repository"** 或直接点 **New Project → Browse All Templates → Other**
4. 或者更直接：打开 https://app.netlify.com/drop
5. 把整个 `20260424160424` 文件夹**拖到网页上**
6. 等 30 秒 → 拿到网址

---

## 备选方案 2：GitHub Pages（永久免费）

```bash
cd /Users/sheayan/CodeBuddy/20260424160424
git init
git add .
git commit -m "韩日规划器"
git branch -M main

# 先在 GitHub 网页创建一个空仓库 kr-jp-trip
git remote add origin https://github.com/你的用户名/kr-jp-trip.git
git push -u origin main

# 去仓库 Settings → Pages → Source 选 "main / root" → Save
# 等 1-2 分钟访问 https://你的用户名.github.io/kr-jp-trip/
```

---

## 🎯 部署后怎么分享？

拿到网址后：
1. 在自己电脑打开这个网址
2. 选好日期/城市/风格 → 点生成
3. 点右下角 📱 **分享按钮** → 弹出二维码
4. 朋友微信 / 支付宝扫一扫 → 看到同样的行程
5. 朋友还能自己改日期生成新行程

**🔥 URL 参数自动同步**：你改完配置后，浏览器地址栏的 URL 会自动带上所有参数（如 `?start=2026-09-26&end=2026-10-06&cityA=SZX...`）。
直接复制这个 URL 发给朋友，朋友打开**不用配置**，自动显示你生成的那份行程！

---

## ❓ 常见问题

**Q：vercel 命令提示 "command not found"？**
```bash
npm install -g vercel
```
Windows 如果没有 npm：先去 https://nodejs.org 下载安装 Node.js

**Q：国内访问 vercel.app 速度慢？**
A：部署时 Vercel 会自动选择最近的 CDN 节点。如果慢可改用 Cloudflare Pages（同样免费）。

**Q：我想用自己的域名？**
A：Vercel 后台 → Domains → Add，跟着引导改域名 DNS 即可（免费自动 HTTPS）。

**Q：以后更新了代码怎么重新部署？**
A：再运行一次 `bash deploy.sh` 就会覆盖部署同一个网址。

---

## 🎉 部署完成后的效果

✅ 全球任意地方可访问（手机、电脑、朋友设备）
✅ HTTPS 自动配置（安全）
✅ CDN 加速（秒开）
✅ URL 带参数（分享即同步配置）
✅ 免费额度完全够用（每月 100GB 流量）

**朋友收到你的网址后**，可以：
- 📱 手机直接打开
- 📄 自己导出 PDF
- 📅 自己导入日历
- 🎒 自己用打包清单
- 🔥 自己改日期生成新行程
