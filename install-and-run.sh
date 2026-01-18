#!/bin/bash

echo "=========================================="
echo "      Todo打卡系统 - 一键安装脚本        "
echo "=========================================="
echo ""

# 检查必要的工具
check_dependency() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ 未找到 $1，请先安装 $1"
        exit 1
    fi
    echo "✅ $1 已安装"
}

echo "🔍 检查依赖..."
check_dependency node
check_dependency npm
check_dependency mongod

# 启动MongoDB
echo ""
echo "🚀 启动MongoDB..."
sudo systemctl start mongod
sleep 2
if systemctl is-active --quiet mongod; then
    echo "✅ MongoDB 启动成功"
else
    echo "⚠️  MongoDB 启动失败，尝试手动启动"
    echo "   运行: sudo systemctl start mongod"
    exit 1
fi

# 安装后端依赖
echo ""
echo "📦 安装后端依赖..."
cd backend
if [ ! -d "node_modules" ]; then
    npm install
    echo "✅ 后端依赖安装完成"
else
    echo "✅ 后端依赖已安装"
fi

# 安装CLI依赖
echo ""
echo "📦 安装CLI依赖..."
cd ../cli
if [ ! -d "node_modules" ]; then
    npm install
    echo "✅ CLI依赖安装完成"
else
    echo "✅ CLI依赖已安装"
fi

# 创建全局命令链接
echo ""
echo "🔗 创建全局命令链接..."
if npm link 2>/dev/null; then
    echo "✅ CLI工具已安装为全局命令 'todo'"
else
    echo "⚠️  无法创建全局链接，可能需要sudo权限"
    echo "   可以手动运行: sudo npm link"
fi

cd ..

# 检查.env文件
echo ""
echo "🔧 检查环境配置..."
if [ ! -f "backend/.env" ]; then
    echo "📝 创建环境配置文件..."
    cat > backend/.env << 'ENV'
PORT=5000
MONGODB_URI=mongodb://localhost:27017/todo_app
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
ENV
    echo "✅ 环境文件创建完成"
else
    echo "✅ 环境文件已存在"
fi

# 生成测试数据
echo ""
read -p "是否生成测试数据？(y/n): " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📊 生成测试数据..."
    cd backend
    if node seed-data.js 2>/dev/null; then
        echo "✅ 测试数据生成完成"
        echo "   测试账号: demo@example.com"
        echo "   测试密码: demopass"
    else
        echo "⚠️  测试数据生成失败，跳过此步骤"
    fi
    cd ..
fi

# 启动后端服务器
echo ""
echo "🚀 启动后端服务器..."
echo "   注意：服务器将在后台运行"
echo "   要停止服务器，运行: pkill -f node"
cd backend
npm run dev > server.log 2>&1 &
SERVER_PID=$!
sleep 5

# 检查服务器是否启动
if curl -s http://localhost:5000/ > /dev/null; then
    echo "✅ 后端服务器启动成功"
    echo "   API地址: http://localhost:5000"
    echo "   日志文件: backend/server.log"
else
    echo "❌ 后端服务器启动失败"
    echo "   查看日志: cat backend/server.log"
    kill $SERVER_PID 2>/dev/null
    exit 1
fi

cd ..

echo ""
echo "=========================================="
echo "        🎉 安装完成！开始使用 🎉         "
echo "=========================================="
echo ""
echo "📱 使用方法："
echo "   1. 在新终端中运行: todo"
echo "   2. 使用测试账号登录:"
echo "       邮箱: demo@example.com"
echo "       密码: demopass"
echo "   3. 或者注册新账号"
echo ""
echo "🔧 常用命令："
echo "   todo                     # 启动Todo CLI"
echo "   cd backend && npm run dev  # 启动后端服务器"
echo "   sudo systemctl start mongod # 启动MongoDB"
echo "   pkill -f node            # 停止所有Node进程"
echo ""
echo "🌐 API接口："
echo "   GET    http://localhost:5000/              # 服务器状态"
echo "   POST   http://localhost:5000/api/auth/register  # 注册"
echo "   POST   http://localhost:5000/api/auth/login     # 登录"
echo "   GET    http://localhost:5000/api/tasks          # 获取任务"
echo "   POST   http://localhost:5000/api/tasks/checkin  # 打卡"
echo ""
echo "💡 提示："
echo "   - 保持后端服务器运行才能使用CLI"
echo "   - 数据存储在MongoDB的todo_app数据库"
echo "   - 修改backend/.env文件可调整配置"
echo ""
echo "现在打开新终端，运行 'todo' 开始使用吧！"
echo ""
