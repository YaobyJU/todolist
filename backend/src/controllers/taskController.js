const Task = require('../models/Task');
const DailyCheckIn = require('../models/DailyCheckIn');

exports.createTask = async (req, res) => {
  try {
    const taskData = {
      ...req.body,
      userId: req.userId
    };

    const task = new Task(taskData);
    await task.save();

    res.status(201).json({
      message: '任务创建成功',
      task
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: '创建任务失败', error: error.message });
  }
};

exports.getTasks = async (req, res) => {
  try {
    const { category, completed } = req.query;
    const filter = { userId: req.userId };

    if (category) filter.category = category;
    if (completed !== undefined) filter.completed = completed === 'true';

    const tasks = await Task.find(filter).sort({ priority: -1, createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: '获取任务失败' });
  }
};

exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: '任务未找到' });
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: '获取任务失败' });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true, runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: '任务未找到' });
    }

    res.json({
      message: '任务更新成功',
      task
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: '更新任务失败' });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!task) {
      return res.status(404).json({ message: '任务未找到' });
    }

    // 删除相关打卡记录
    await DailyCheckIn.deleteMany({ taskId: req.params.id });

    res.json({ message: '任务删除成功' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: '删除任务失败' });
  }
};

exports.checkInTask = async (req, res) => {
  try {
    const { taskId, notes } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 检查任务是否存在且属于当前用户
    const task = await Task.findOne({ _id: taskId, userId: req.userId });
    if (!task) {
      return res.status(404).json({ message: '任务未找到' });
    }

    // 创建或更新打卡记录
    const checkIn = await DailyCheckIn.findOneAndUpdate(
      {
        userId: req.userId,
        taskId,
        date: today
      },
      {
        completed: true,
        completedAt: new Date(),
        notes
      },
      {
        upsert: true,
        new: true
      }
    );

    // 如果是每日重复任务，重置完成状态以便明天再次打卡
    if (task.isRecurring) {
      task.completed = false;
      await task.save();
    } else {
      // 如果不是重复任务，标记为完成
      task.completed = true;
      await task.save();
    }

    res.json({
      message: '打卡成功',
      checkIn
    });
  } catch (error) {
    console.error('Check-in error:', error);
    res.status(500).json({ message: '打卡失败', error: error.message });
  }
};

exports.getDailyStats = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // 获取当天的打卡记录
    const checkIns = await DailyCheckIn.find({
      userId: req.userId,
      date: { $gte: targetDate, $lt: nextDay },
      completed: true
    }).populate('taskId', 'title');

    // 获取用户的所有任务
    const totalTasks = await Task.countDocuments({ userId: req.userId });
    const completedTasks = await Task.countDocuments({ 
      userId: req.userId, 
      completed: true 
    });

    // 计算连续打卡天数（简化版本）
    const recentCheckIns = await DailyCheckIn.find({
      userId: req.userId,
      completed: true
    }).sort({ date: -1 }).limit(30);

    let currentStreak = 0;
    let lastDate = null;
    
    for (const checkIn of recentCheckIns) {
      const checkInDate = new Date(checkIn.date).toDateString();
      
      if (lastDate === null) {
        lastDate = checkInDate;
        currentStreak = 1;
        continue;
      }
      
      const prevDate = new Date(lastDate);
      const currDate = new Date(checkInDate);
      const dayDiff = Math.floor((prevDate - currDate) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === 1) {
        currentStreak++;
        lastDate = checkInDate;
      } else if (dayDiff > 1) {
        break;
      }
    }

    // 获取今日已打卡任务
    const todayCheckedTasks = checkIns.map(checkIn => ({
      _id: checkIn.taskId?._id,
      title: checkIn.taskId?.title,
      checkedAt: checkIn.completedAt,
      notes: checkIn.notes
    }));

    res.json({
      date: targetDate.toISOString().split('T')[0],
      todayCheckIns: checkIns.length,
      checkIns: todayCheckedTasks,
      totalTasks,
      completedTasks,
      completionRate: totalTasks > 0 ? (completedTasks / totalTasks * 100).toFixed(1) : 0,
      currentStreak,
      longestStreak: currentStreak // 简化版本，实际应该从数据库记录中获取
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ message: '获取统计失败' });
  }
};

// ================== 新增方法 ==================

// 获取当日未打卡的任务
exports.getTodayNotCheckedTasks = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // 获取用户的所有未完成任务
    const allTasks = await Task.find({ 
      userId: req.userId,
      completed: false 
    });
    
    // 获取今日已打卡的任务ID
    const todayCheckIns = await DailyCheckIn.find({
      userId: req.userId,
      date: { $gte: today, $lt: tomorrow },
      completed: true
    });
    
    const todayCheckedTaskIds = todayCheckIns.map(checkIn => 
      checkIn.taskId.toString()
    );
    
    // 过滤出今日未打卡的任务
    const todayNotCheckedTasks = allTasks.filter(task => 
      !todayCheckedTaskIds.includes(task._id.toString())
    );
    
    res.json({
      success: true,
      data: todayNotCheckedTasks,
      today: today.toISOString().split('T')[0],
      total: todayNotCheckedTasks.length,
      checkedCount: todayCheckedTaskIds.length
    });
  } catch (error) {
    console.error('Get today not checked tasks error:', error);
    res.status(500).json({ 
      success: false,
      message: '获取今日未打卡任务失败',
      error: error.message 
    });
  }
};

// 获取今日已打卡的任务
exports.getTodayCheckedTasks = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    // 获取今日打卡记录并关联任务信息
    const todayCheckIns = await DailyCheckIn.find({
      userId: req.userId,
      date: { $gte: today, $lt: tomorrow },
      completed: true
    }).populate('taskId', 'title description category priority');
    
    // 格式化为前端需要的结构
    const checkedTasks = todayCheckIns.map(checkIn => ({
      _id: checkIn.taskId?._id || checkIn.taskId,
      title: checkIn.taskId?.title || '未知任务',
      description: checkIn.taskId?.description,
      category: checkIn.taskId?.category,
      priority: checkIn.taskId?.priority || 1,
      checkedAt: checkIn.completedAt,
      checkInId: checkIn._id,
      notes: checkIn.notes
    }));
    
    res.json({
      success: true,
      data: checkedTasks,
      today: today.toISOString().split('T')[0],
      total: checkedTasks.length
    });
  } catch (error) {
    console.error('Get today checked tasks error:', error);
    res.status(500).json({ 
      success: false,
      message: '获取今日已打卡任务失败',
      error: error.message 
    });
  }
};
