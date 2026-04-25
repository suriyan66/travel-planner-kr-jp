#!/bin/bash
# 🚀 一键部署到 Vercel 脚本
# 运行方式：bash deploy.sh

set -e

echo "╔════════════════════════════════════════╗"
echo "║  🛫 韩日旅游规划器 · 一键部署到 Vercel  ║"
echo "╚════════════════════════════════════════╝"
echo ""

# 1. 检查 Node.js
if ! command -v node &> /dev/null; then
  echo "❌ 未检测到 Node.js，请先安装："
  echo "   brew install node     # macOS"
  echo "   或访问 https://nodejs.org"
  exit 1
fi
echo "✅ Node.js 已安装: $(node -v)"

# 2. 检查 Vercel CLI，没有就装
if ! command -v vercel &> /dev/null; then
  echo ""
  echo "📦 正在安装 Vercel CLI（首次使用需要）..."
  npm install -g vercel
fi
echo "✅ Vercel CLI 已就绪: $(vercel -v 2>&1 | head -1)"

# 3. 进入项目目录
cd "$(dirname "$0")"
echo "📂 项目目录: $(pwd)"

# 4. 检查必要文件
required_files=("index.html" "styles.css" "data.js" "planner.js" "app.js" "tools.js" "features.js")
for f in "${required_files[@]}"; do
  if [ ! -f "$f" ]; then
    echo "❌ 缺少文件: $f"
    exit 1
  fi
done
echo "✅ 所有项目文件齐全"

# 5. 部署
echo ""
echo "🚀 开始部署到 Vercel..."
echo "   （首次运行会提示登录 Vercel，按提示选 GitHub/Email 登录即可）"
echo ""

vercel --prod --yes

echo ""
echo "╔════════════════════════════════════════╗"
echo "║  ✅ 部署完成！                          ║"
echo "║                                        ║"
echo "║  🎉 网址已生成在上面，朋友打开扫码即可  ║"
echo "║  💡 下次部署继续运行本脚本即可          ║"
echo "╚════════════════════════════════════════╝"
