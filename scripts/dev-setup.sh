#!/usr/bin/env bash
# AI Comic Studio — 一键启动开发环境
# 用法: ./scripts/dev-setup.sh [--reset]
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

info()  { echo -e "${GREEN}[INFO]${NC} $1"; }
warn()  { echo -e "${YELLOW}[WARN]${NC} $1"; }
error() { echo -e "${RED}[ERROR]${NC} $1"; }

# ─── 检查依赖 ───────────────────────────────────────
check_deps() {
  if ! command -v docker &>/dev/null; then
    error "Docker 未安装，请先安装 Docker Desktop"
    exit 1
  fi
  if ! docker info &>/dev/null; then
    error "Docker 未运行，请先启动 Docker Desktop"
    exit 1
  fi
  if ! command -v pnpm &>/dev/null; then
    error "pnpm 未安装，运行: npm install -g pnpm"
    exit 1
  fi
}

# ─── 检查本机 PostgreSQL 冲突 ────────────────────────
check_port_conflict() {
  # 检查是否有 Homebrew PostgreSQL 在运行
  if command -v brew &>/dev/null; then
    if brew services list 2>/dev/null | grep -q "postgresql.*started"; then
      warn "检测到本机 Homebrew PostgreSQL 正在运行，停止它以避免端口冲突..."
      brew services stop postgresql@16 2>/dev/null || brew services stop postgresql 2>/dev/null || true
      sleep 2
    fi
  fi
}

# ─── 启动基础设施容器 ───────────────────────────────
start_infra() {
  info "启动 PostgreSQL 和 Redis 容器..."
  docker compose up -d

  info "等待容器就绪..."
  local max_wait=30
  local count=0
  while [ $count -lt $max_wait ]; do
    if docker exec acs-postgres pg_isready -U acs -d acs_dev &>/dev/null && \
       docker exec acs-redis redis-cli ping &>/dev/null; then
      info "✅ PostgreSQL 和 Redis 已就绪"
      return 0
    fi
    sleep 1
    count=$((count + 1))
  done
  error "容器启动超时"
  exit 1
}

# ─── 初始化 .env ────────────────────────────────────
setup_env() {
  if [ ! -f .env ]; then
    info "从 .env.example 创建 .env..."
    cp .env.example .env
    info "✅ .env 已创建，请根据需要修改配置"
  else
    info ".env 已存在，跳过"
  fi
}

# ─── 安装依赖 ───────────────────────────────────────
install_deps() {
  info "安装项目依赖..."
  pnpm install
}

# ─── 数据库迁移 & 种子 ──────────────────────────────
setup_database() {
  info "运行 Prisma 迁移..."
  cd apps/server
  npx prisma generate --schema src/prisma/schema.prisma
  npx prisma migrate dev --schema src/prisma/schema.prisma
  info "运行种子数据..."
  npx prisma db seed
  cd ../..
  info "✅ 数据库初始化完成"
}

# ─── 重置（可选）────────────────────────────────────
reset_all() {
  warn "⚠️  即将删除所有数据并重新初始化..."
  read -p "确认？(y/N) " confirm
  if [ "$confirm" != "y" ] && [ "$confirm" != "Y" ]; then
    info "取消重置"
    exit 0
  fi
  info "停止并删除容器..."
  docker compose down -v
  start_infra
  setup_database
  info "✅ 重置完成"
}

# ─── 状态检查 ───────────────────────────────────────
show_status() {
  echo ""
  echo "══════════════════════════════════════════"
  echo "  AI Comic Studio — 开发环境状态"
  echo "══════════════════════════════════════════"
  echo ""
  docker ps --filter "name=acs-" --format "  {{.Names}}\t{{.Status}}\t{{.Ports}}"
  echo ""
  echo "  📦 PostgreSQL: postgresql://acs:acs_dev_2026@localhost:5432/acs_dev"
  echo "  📦 Redis:      redis://localhost:6379"
  echo "  🌐 API:        http://localhost:3001"
  echo "  🌐 Web:        http://localhost:3000"
  echo ""
  echo "  启动后端: pnpm --filter server dev"
  echo "  启动前端: pnpm --filter web dev"
  echo "  全部启动: pnpm dev"
  echo ""
  echo "  默认管理员: admin / admin123456"
  echo "  测试用户:   member / member123456"
  echo ""
  echo "══════════════════════════════════════════"
}

# ─── 主流程 ─────────────────────────────────────────
main() {
  echo ""
  echo "🎬 AI Comic Studio — 开发环境初始化"
  echo ""

  check_deps
  check_port_conflict

  if [ "${1:-}" = "--reset" ]; then
    reset_all
    show_status
    return
  fi

  start_infra
  setup_env
  install_deps
  setup_database
  show_status
}

main "$@"
