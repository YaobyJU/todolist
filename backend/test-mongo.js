const mongoose = require('mongoose');

async function testMongoDBConnection() {
  console.log('Testing MongoDB connection...');
  
  try {
    // 最简单的连接方式
    await mongoose.connect('mongodb://localhost:27017/test_todo');
    console.log('✅ MongoDB connected successfully!');
    
    // 列出数据库
    const dbs = await mongoose.connection.db.admin().listDatabases();
    console.log('📊 Available databases:');
    dbs.databases.forEach(db => {
      console.log(`   - ${db.name}`);
    });
    
    // 创建测试集合
    const Test = mongoose.model('Test', new mongoose.Schema({ name: String }));
    await Test.create({ name: 'Test Document' });
    console.log('✅ Test document created successfully');
    
    // 查询测试
    const docs = await Test.find();
    console.log(`📝 Found ${docs.length} documents in 'tests' collection`);
    
    // 清理
    await Test.deleteMany({});
    console.log('🧹 Test documents cleaned up');
    
    await mongoose.connection.close();
    console.log('🔌 Connection closed.');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('Error details:', error);
  }
}

testMongoDBConnection();
