const mongoose = require('mongoose');
const User = require('./src/models/User');

async function testAuth() {
  console.log('🔧 测试用户认证系统...\n');
  
  try {
    // 连接数据库
    await mongoose.connect('mongodb://localhost:27017/todo_app');
    console.log('✅ 数据库连接成功');
    
    // 清理测试用户
    await User.deleteMany({ 
      $or: [
        { email: 'test@example.com' },
        { email: 'test2@example.com' }
      ] 
    });
    console.log('🧹 清理旧的测试用户');
    
    // 测试1: 注册用户
    console.log('\n📝 测试1: 用户注册');
    try {
      const user = new User({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
      
      await user.save();
      console.log('✅ 用户注册成功');
      console.log(`  用户名: ${user.username}`);
      console.log(`  邮箱: ${user.email}`);
      console.log(`  加密密码: ${user.password.substring(0, 20)}...`);
    } catch (error) {
      console.error('❌ 用户注册失败:', error.message);
      if (error.code === 11000) {
        console.log('  错误: 用户名或邮箱已存在');
      }
    }
    
    // 测试2: 注册重复用户
    console.log('\n📝 测试2: 注册重复用户');
    try {
      const duplicateUser = new User({
        username: 'testuser',
        email: 'test2@example.com',
        password: 'password123'
      });
      
      await duplicateUser.save();
      console.log('❌ 重复用户名应该失败但通过了');
    } catch (error) {
      console.log('✅ 重复用户名被正确阻止:', error.message);
    }
    
    // 测试3: 密码验证
    console.log('\n📝 测试3: 密码验证');
    const user = await User.findOne({ email: 'test@example.com' });
    if (user) {
      const isValid = await user.comparePassword('password123');
      console.log(`✅ 正确密码验证: ${isValid ? '成功' : '失败'}`);
      
      const isInvalid = await user.comparePassword('wrongpassword');
      console.log(`✅ 错误密码验证: ${!isInvalid ? '失败(正确)' : '不应该成功'}`);
    } else {
      console.log('❌ 找不到测试用户');
    }
    
    // 测试4: 短密码验证
    console.log('\n📝 测试4: 短密码验证');
    try {
      const shortPasswordUser = new User({
        username: 'shortuser',
        email: 'short@example.com',
        password: '123'  // 太短
      });
      
      await shortPasswordUser.save();
      console.log('❌ 短密码应该失败但通过了');
    } catch (error) {
      console.log('✅ 短密码被正确阻止:', error.message);
    }
    
    // 测试5: 无效邮箱格式
    console.log('\n📝 测试5: 无效邮箱格式');
    try {
      const invalidEmailUser = new User({
        username: 'invaliduser',
        email: 'invalid-email',
        password: 'password123'
      });
      
      await invalidEmailUser.save();
      console.log('❌ 无效邮箱应该失败但通过了');
    } catch (error) {
      console.log('✅ 无效邮箱被正确阻止:', error.message);
    }
    
    console.log('\n🎉 测试完成！');
    
  } catch (error) {
    console.error('❌ 测试失败:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 数据库连接已关闭');
  }
}

testAuth();
