// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloud1-2ggmka1w08bab9f4' // 明确指定云开发环境 ID
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 获取用户信息
    const wxContext = cloud.getWXContext()
    const openid = wxContext.OPENID
    const appid = wxContext.APPID
    
    console.log('云函数被调用，openid:', openid)
    
    if (!openid) {
      return {
        success: false,
        message: '获取 openid 失败'
      }
    }
    
    // 检查用户是否已存在
    const userResult = await db.collection('users').where({ openid }).get()
    
    if (userResult.data.length === 0) {
      // 创建新用户
      await db.collection('users').add({
        data: {
          openid,
          appid,
          nickname: '微信用户',
          avatar: '',
          createdAt: db.serverDate(),
          updatedAt: db.serverDate()
        }
      })
      console.log('创建新用户成功，openid:', openid)
    } else {
      console.log('用户已存在，openid:', openid)
    }
    
    return {
      success: true,
      openid: openid,
      appid: appid,
      message: '登录成功',
      tcbContext: {
        OPENID: openid
      }
    }
  } catch (error) {
    console.error('登录失败', error)
    return {
      success: false,
      message: '登录失败：' + error.message,
      error: error.message
    }
  }
}