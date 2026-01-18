const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 30
  },
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  }
}, {
  timestamps: true
});

// 使用 async/await 版本的密码加密中间件
userSchema.pre('save', async function() {
  // 只有在密码被修改时才加密
  if (!this.isModified('password')) {
    return;
  }

  try {
    // 生成盐
    const salt = await bcrypt.genSalt(10);
    // 使用盐加密密码
    const hash = await bcrypt.hash(this.password, salt);
    // 将加密后的密码赋值给用户
    this.password = hash;
  } catch (error) {
    throw error;
  }
});

// 密码验证方法
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw error;
  }
};

module.exports = mongoose.model('User', userSchema);
