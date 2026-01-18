const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// 导入路由
const authRoutes = require('./src/routes/auth');
const taskRoutes = require('./src/routes/task');

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 基本路由
app.get('/', (req, res) => {
  res.json({ 
    message: 'Todo App API is running!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      tasks: '/api/tasks'
    },
    timestamp: new Date().toISOString()
  });
});

// API 路由
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 处理
app.use((req, res) => {
  res.status(404).json({ message: 'API endpoint not found' });
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ message: '服务器内部错误', error: err.message });
});

// 数据库连接
const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://localhost:27017/todo_app');
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// 启动服务器
const startServer = async () => {
  try {
    await connectDB();
    
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📊 Database: todo_app`);
      console.log(`🔑 API endpoints:`);
      console.log(`   http://localhost:${PORT}/api/auth`);
      console.log(`   http://localhost:${PORT}/api/tasks`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
  }
};

// 启动应用
startServer();
