// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloud1-2ggmka1w08bab9f4' // 明确指定云开发环境ID
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 创建用户集合
    await db.createCollection('users')
    console.log('创建用户集合成功')
    
    // 创建卦象记录集合
    await db.createCollection('divination_records')
    console.log('创建卦象记录集合成功')
    
    // 创建收藏集合
    await db.createCollection('favorites')
    console.log('创建收藏集合成功')
    
    return {
      success: true,
      message: '数据库集合初始化成功'
    }
  } catch (error) {
    console.error('初始化数据库失败', error)
    return {
      success: false,
      message: '数据库集合初始化失败',
      error: error.message
    }
  }
}