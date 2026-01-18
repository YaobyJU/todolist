const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const authMiddleware = require('../middleware/auth');

// 所有任务路由都需要认证
router.use(authMiddleware);

// 获取所有任务
router.get('/', taskController.getTasks);

// 获取单个任务
router.get('/:id', taskController.getTaskById);

// 创建任务
router.post('/', taskController.createTask);

// 更新任务
router.put('/:id', taskController.updateTask);

// 删除任务
router.delete('/:id', taskController.deleteTask);

// 任务打卡
router.post('/checkin', taskController.checkInTask);

// 获取统计信息
router.get('/stats/daily', taskController.getDailyStats);

// =========== 新增路由 ===========
// 获取今日未打卡的任务
router.get('/today/not-checked', taskController.getTodayNotCheckedTasks);

// 获取今日已打卡的任务
router.get('/today/checked', taskController.getTodayCheckedTasks);

module.exports = router;
