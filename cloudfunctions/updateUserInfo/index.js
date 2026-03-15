// cloudfunctions/updateUserInfo/index.js
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  
  try {
    const { nickname, avatar } = event;
    
    // 验证参数
    if (!nickname && !avatar) {
      return {
        success: false,
        message: '请提供昵称或头像'
      };
    }
    
    // 检查用户是否存在
    const userResult = await db.collection('users').where({ openid }).get();
    
    if (userResult.data.length > 0) {
      // 更新现有用户信息
      const userId = userResult.data[0]._id;
      const updateData = {
        updatedAt: db.serverDate()
      };
      
      if (nickname !== undefined) {
        updateData.nickname = nickname;
      }
      
      if (avatar !== undefined) {
        updateData.avatar = avatar;
      }
      
      await db.collection('users').doc(userId).update({
        data: updateData
      });
      
      return {
        success: true,
        message: '更新成功',
        data: {
          openid,
          nickname: updateData.nickname,
          avatar: updateData.avatar
        }
      };
    } else {
      // 创建新用户
      const newUser = {
        openid,
        nickname: nickname || '微信用户',
        avatar: avatar || '',
        createdAt: db.serverDate(),
        updatedAt: db.serverDate()
      };
      
      await db.collection('users').add({
        data: newUser
      });
      
      return {
        success: true,
        message: '创建成功',
        data: newUser
      };
    }
  } catch (err) {
    console.error('更新用户信息失败:', err);
    return {
      success: false,
      message: '更新失败：' + err.message,
      error: err
    };
  }
};
