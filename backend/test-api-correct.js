const axios = require('axios');
const API_BASE = 'http://localhost:5000';

async function testAllAPIs() {
  console.log('🚀 开始全面测试 Todo API...\n');
  let authToken = '';
  let userId = '';
  let taskIds = [];

  try {
    // 1. 测试服务器状态 - 使用根路径
    console.log('1. 测试服务器状态...');
    const statusRes = await axios.get(`${API_BASE}/`);
    console.log(`✅ 服务器状态: ${statusRes.data.message}`);
    console.log(`   可用端点:`, statusRes.data.endpoints);

    // 2. 注册新用户
    console.log('\n2. 注册测试用户...');
    const timestamp = Date.now();
    const registerRes = await axios.post(`${API_BASE}/api/auth/register`, {
      username: `testuser_${timestamp}`,
      email: `test_${timestamp}@example.com`,
      password: 'password123'
    });
    console.log(`✅ 用户注册成功: ${registerRes.data.user.username}`);
    authToken = registerRes.data.token;
    userId = registerRes.data.user.id;

    // 3. 测试登录
    console.log('\n3. 测试登录...');
    const loginRes = await axios.post(`${API_BASE}/api/auth/login`, {
      email: `test_${timestamp}@example.com`,
      password: 'password123'
    });
    console.log(`✅ 登录成功: ${loginRes.data.user.username}`);

    // 4. 获取用户信息
    console.log('\n4. 获取用户信息...');
    const profileRes = await axios.get(`${API_BASE}/api/auth/profile`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`✅ 获取用户信息: ${profileRes.data.email}`);

    // 5. 创建多个任务
    console.log('\n5. 创建测试任务...');
    const tasksData = [
      {
        title: '晨跑30分钟',
        description: '每天早上6点晨跑',
        priority: 3,
        category: '健康',
        isRecurring: true
      },
      {
        title: '阅读技术书籍',
        description: '每天阅读30分钟',
        priority: 2,
        category: '学习',
        isRecurring: true
      },
      {
        title: '完成项目报告',
        description: '周五前完成项目报告',
        priority: 4,
        category: '工作',
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ];

    for (const taskData of tasksData) {
      const taskRes = await axios.post(`${API_BASE}/api/tasks`, taskData, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      taskIds.push(taskRes.data.task._id);
      console.log(`   ✅ 创建任务: ${taskRes.data.task.title}`);
    }

    // 6. 获取所有任务
    console.log('\n6. 获取所有任务...');
    const tasksRes = await axios.get(`${API_BASE}/api/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`✅ 获取到 ${tasksRes.data.length} 个任务`);

    // 7. 获取单个任务详情
    console.log('\n7. 获取单个任务详情...');
    const taskDetailRes = await axios.get(`${API_BASE}/api/tasks/${taskIds[0]}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`✅ 获取任务详情: ${taskDetailRes.data.title}`);

    // 8. 更新任务
    console.log('\n8. 更新任务...');
    const updateRes = await axios.put(`${API_BASE}/api/tasks/${taskIds[1]}`, {
      priority: 5,
      description: '更新后的描述：每天阅读45分钟技术书籍'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`✅ 更新任务成功: ${updateRes.data.message}`);

    // 9. 任务打卡
    console.log('\n9. 任务打卡...');
    const checkInRes = await axios.post(`${API_BASE}/api/tasks/checkin`, {
      taskId: taskIds[0],
      notes: '今天完成得很好！'
    }, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`✅ 打卡成功: ${checkInRes.data.message}`);

    // 10. 获取统计信息
    console.log('\n10. 获取每日统计...');
    const statsRes = await axios.get(`${API_BASE}/api/tasks/stats/daily`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`✅ 统计获取成功:`);
    console.log(`   今日打卡: ${statsRes.data.todayCheckIns || 0} 次`);
    console.log(`   总任务数: ${statsRes.data.totalTasks || 0}`);
    console.log(`   完成率: ${statsRes.data.completionRate || 0}%`);
    console.log(`   连续打卡: ${statsRes.data.currentStreak || 0} 天`);

    // 11. 删除一个任务
    console.log('\n11. 删除任务...');
    const deleteRes = await axios.delete(`${API_BASE}/api/tasks/${taskIds[2]}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`✅ 删除任务成功: ${deleteRes.data.message}`);

    // 12. 验证删除后任务数量
    console.log('\n12. 验证任务数量...');
    const finalTasksRes = await axios.get(`${API_BASE}/api/tasks`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log(`✅ 剩余任务数: ${finalTasksRes.data.length} 个`);

    console.log('\n🎉🎉🎉 所有API测试通过！ 🎉🎉🎉');
    console.log('\n📊 测试总结:');
    console.log(`   ✅ 测试了 12 个API端点`);
    console.log(`   ✅ 创建了 ${tasksData.length} 个任务`);
    console.log(`   ✅ 用户: test_${timestamp}@example.com`);
    console.log(`   ✅ Token: ${authToken.substring(0, 30)}...`);

  } catch (error) {
    console.error('\n❌ 测试失败:');
    if (error.response) {
      console.error(`   状态码: ${error.response.status}`);
      console.error(`   错误信息: ${JSON.stringify(error.response.data)}`);
      console.error(`   请求URL: ${error.config?.url}`);
      if (error.config?.data) {
        console.error(`   请求数据: ${JSON.stringify(JSON.parse(error.config.data))}`);
      }
    } else {
      console.error(`   错误: ${error.message}`);
    }
  }
}

testAllAPIs();
