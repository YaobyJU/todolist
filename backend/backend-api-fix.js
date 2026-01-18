// 在 taskController.js 中添加一个新方法
const getTodayNotCheckedTasks = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // 获取用户的所有未完成任务
    const allTasks = await Task.find({ 
      userId: req.userId,
      completed: false 
    });
    
    // 获取今日已打卡的任务ID
    const todayCheckIns = await DailyCheckIn.find({
      userId: req.userId,
      date: today,
      completed: true
    });
    
    const todayCheckedTaskIds = todayCheckIns.map(checkIn => checkIn.taskId.toString());
    
    // 过滤出今日未打卡的任务
    const todayNotCheckedTasks = allTasks.filter(task => 
      !todayCheckedTaskIds.includes(task._id.toString())
    );
    
    res.json(todayNotCheckedTasks);
  } catch (error) {
    console.error('Get today not checked tasks error:', error);
    res.status(500).json({ message: '获取今日未打卡任务失败' });
  }
};

// 然后在 taskRoutes.js 中添加新路由
// 在文件末尾添加：
// router.get('/today-not-checked', taskController.getTodayNotCheckedTasks);
