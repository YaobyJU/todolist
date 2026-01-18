const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

async function debugBcrypt() {
  console.log('🔍 调试 bcryptjs 问题...\n');
  
  try {
    // 测试 bcrypt 基本功能
    console.log('1. 测试 bcrypt.genSalt:');
    const salt = await bcrypt.genSalt(10);
    console.log(`   ✅ Salt 生成成功: ${salt.substring(0, 20)}...`);
    
    console.log('\n2. 测试 bcrypt.hash:');
    const hash = await bcrypt.hash('password123', salt);
    console.log(`   ✅ Hash 生成成功: ${hash.substring(0, 20)}...`);
    
    console.log('\n3. 测试 bcrypt.compare:');
    const match = await bcrypt.compare('password123', hash);
    console.log(`   ✅ 密码匹配: ${match}`);
    
    const notMatch = await bcrypt.compare('wrongpassword', hash);
    console.log(`   ✅ 密码不匹配: ${!notMatch}`);
    
    console.log('\n4. 测试回调版本:');
    bcrypt.genSalt(10, (err, salt2) => {
      if (err) {
        console.log(`   ❌ 回调 genSalt 错误: ${err.message}`);
      } else {
        console.log(`   ✅ 回调 genSalt 成功`);
        
        bcrypt.hash('password123', salt2, (err, hash2) => {
          if (err) {
            console.log(`   ❌ 回调 hash 错误: ${err.message}`);
          } else {
            console.log(`   ✅ 回调 hash 成功`);
            
            bcrypt.compare('password123', hash2, (err, result) => {
              if (err) {
                console.log(`   ❌ 回调 compare 错误: ${err.message}`);
              } else {
                console.log(`   ✅ 回调 compare 成功: ${result}`);
              }
            });
          }
        });
      }
    });
    
    console.log('\n🎉 bcryptjs 功能正常！');
    
  } catch (error) {
    console.error('\n❌ bcryptjs 测试失败:', error.message);
    console.error('错误堆栈:', error.stack);
  }
}

debugBcrypt();
