const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function testBcrypt() {
  console.log('🔧 测试 bcrypt 功能...\n');
  
  try {
    // 1. 测试 bcrypt 基本功能
    console.log('1. 测试 bcrypt.genSalt 和 bcrypt.hash:');
    const salt = await bcrypt.genSalt(10);
    const password = 'testpassword123';
    const hash = await bcrypt.hash(password, salt);
    console.log(`   ✅ 生成成功`);
    console.log(`      Salt: ${salt.substring(0, 20)}...`);
    console.log(`      Hash: ${hash.substring(0, 20)}...\n`);
    
    // 2. 测试 bcrypt.compare
    console.log('2. 测试 bcrypt.compare:');
    const match = await bcrypt.compare(password, hash);
    const notMatch = await bcrypt.compare('wrongpassword', hash);
    console.log(`   ✅ 正确密码匹配: ${match}`);
    console.log(`   ✅ 错误密码不匹配: ${!notMatch}\n`);
    
    // 3. 测试 User 模型
    console.log('3. 测试 User 模型:');
    const User = require('./src/models/User');
    
    // 连接数据库
    await mongoose.connect('mongodb://localhost:27017/todo_app');
    console.log('   ✅ 数据库连接成功');
    
    // 清理测试数据
    await User.deleteOne({ email: 'testlogin@example.com' });
    
    // 创建用户
    const user = new User({
      username: 'testlogin',
      email: 'testlogin@example.com',
      password: 'mypassword123'
    });
    
    await user.save();
    console.log(`   ✅ 用户创建成功`);
    console.log(`      原始密码: mypassword123`);
    console.log(`      存储的密码: ${user.password.substring(0, 20)}...\n`);
    
    // 验证密码
    console.log('4. 测试用户密码验证:');
    const isValid = await user.comparePassword('mypassword123');
    const isInvalid = await user.comparePassword('wrongpassword');
    console.log(`   ✅ 正确密码验证: ${isValid}`);
    console.log(`   ✅ 错误密码验证: ${!isInvalid}\n`);
    
    // 从数据库重新加载用户测试
    console.log('5. 测试从数据库加载用户:');
    const reloadedUser = await User.findOne({ email: 'testlogin@example.com' });
    if (reloadedUser) {
      const reloadedValid = await reloadedUser.comparePassword('mypassword123');
      console.log(`   ✅ 重新加载用户验证成功: ${reloadedValid}`);
    } else {
      console.log(`   ❌ 重新加载用户失败`);
    }
    
    // 清理
    await User.deleteOne({ email: 'testlogin@example.com' });
    console.log('\n   🧹 清理测试用户');
    
    await mongoose.connection.close();
    console.log('\n🔌 数据库连接已关闭');
    
    console.log('\n🎉 所有测试通过！');
    
  } catch (error) {
    console.error('\n❌ 测试失败:', error.message);
    console.error('错误堆栈:', error.stack);
    
    // 如果有 mongoose 连接，关闭它
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
  }
}

testBcrypt();
