// 测试云开发环境配置
const cloud = require('wx-server-sdk');

console.log('测试云开发环境配置');
try {
  cloud.init({
    env: 'cloud1-2ggmka1w08bab9f4'
  });
  console.log('云开发环境初始化成功');
  
  const db = cloud.database();
  console.log('数据库初始化成功');
  
  // 尝试获取数据库集合
  db.collection('divination_records').get()
    .then(res => {
      console.log('获取divination_records集合成功，数据量:', res.data.length);
    })
    .catch(err => {
      console.error('获取divination_records集合失败:', err);
    });
} catch (error) {
  console.error('云开发环境初始化失败:', error);
}