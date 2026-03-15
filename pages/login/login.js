// login.js
const app = getApp();
const db = wx.cloud.database();

Page({
  data: {},

  // 测试云开发连接
  testCloudConnection() {
    wx.showLoading({ title: '测试云连接...' });
    
    wx.cloud.callFunction({
      name: 'login',
      data: {},
      success: (res) => {
        wx.hideLoading();
        console.log('云函数调用成功:', res);
        wx.showToast({ title: '云连接正常', icon: 'success' });
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('云函数调用失败:', err);
        const errorMessage = err.errMsg || '未知错误';
        wx.showToast({ title: '云连接失败: ' + errorMessage, icon: 'none' });
      }
    });
  },

  // 微信登录（使用微信用户信息）
  onWechatLogin() {
    wx.showLoading({ title: '登录中...' });
    
    // 调用云函数登录
    wx.cloud.callFunction({
      name: 'login',
      success: (loginRes) => {
        console.log('云函数登录成功:', loginRes);
        console.log('云函数返回result:', loginRes.result);
        
        // 适配云函数返回的实际结构
        let openid;
        if (loginRes.result.openid) {
          // 预期的结构
          openid = loginRes.result.openid;
        } else if (loginRes.result.tcbContext && loginRes.result.tcbContext.OPENID) {
          // 实际返回的结构
          openid = loginRes.result.tcbContext.OPENID;
        } else if (loginRes.result.userInfo && loginRes.result.userInfo.openId) {
          // 其他可能的结构
          openid = loginRes.result.userInfo.openId;
        }
        
        console.log('获取到的openid:', openid);
        
        if (openid) {
          // 保存登录状态
          app.globalData.openid = openid;
          wx.setStorageSync('openid', openid);
          console.log('设置后的globalData.openid:', app.globalData.openid);
          
          // 保存用户信息（使用微信用户默认信息）
          const userInfo = {
            nickName: '微信用户',
            avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + openid, // 使用唯一头像
            gender: 0,
            city: '',
            province: '',
            country: ''
          };
          
          app.globalData.userInfo = userInfo;
          wx.setStorageSync('userInfo', userInfo);
          console.log('设置后的globalData.userInfo:', app.globalData.userInfo);
          
          // 保存用户信息到数据库
          this.saveUserInfo(openid, userInfo);
          
          wx.hideLoading();
          wx.showToast({ title: '微信登录成功', icon: 'success' });
          wx.switchTab({ url: '/pages/index/index' });
        } else {
          wx.hideLoading();
          wx.showToast({ title: '云登录失败: 无法获取openid', icon: 'none' });
          // 尝试本地登录
          this.localLogin('wechat');
        }
      },
      fail: (err) => {
        console.error('云函数调用失败:', err);
        wx.hideLoading();
        wx.showToast({ title: '云连接失败，使用本地登录', icon: 'none' });
        // 尝试本地登录
        this.localLogin('wechat');
      }
    });
  },

  // 匿名登录
  anonymousLogin() {
    wx.showLoading({ title: '登录中...' });
    
    // 优先尝试云函数登录
    wx.cloud.callFunction({
      name: 'login',
      success: (res) => {
        console.log('云函数匿名登录成功:', res);
        console.log('云函数返回result:', res.result);
        
        // 适配云函数返回的实际结构
        let openid;
        if (res.result.openid) {
          // 预期的结构
          openid = res.result.openid;
        } else if (res.result.tcbContext && res.result.tcbContext.OPENID) {
          // 实际返回的结构
          openid = res.result.tcbContext.OPENID;
        } else if (res.result.userInfo && res.result.userInfo.openId) {
          // 其他可能的结构
          openid = res.result.userInfo.openId;
        }
        
        console.log('获取到的openid:', openid);
        
        if (openid) {
          app.globalData.openid = openid;
          wx.setStorageSync('openid', openid);
          console.log('设置后的globalData.openid:', app.globalData.openid);
          
          wx.hideLoading();
          wx.showToast({ title: '云登录成功', icon: 'success' });
          wx.switchTab({ url: '/pages/index/index' });
        } else {
          wx.hideLoading();
          wx.showToast({ title: '云登录失败: 无法获取openid', icon: 'none' });
          // 尝试本地登录
          this.localLogin('anonymous');
        }
      },
      fail: (err) => {
        console.error('云函数调用失败:', err);
        wx.hideLoading();
        wx.showToast({ title: '云连接失败，使用本地登录', icon: 'none' });
        // 尝试本地登录
        this.localLogin('anonymous');
      }
    });
  },

  // 本地登录备用方案
  localLogin(type) {
    wx.showLoading({ title: '本地登录中...' });
    
    // 生成临时openid
    const tempOpenid = type + '_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // 保存登录状态
    app.globalData.openid = tempOpenid;
    wx.setStorageSync('openid', tempOpenid);
    
    if (type === 'wechat') {
      // 模拟用户信息
      const userInfo = {
        nickName: '用户' + tempOpenid.substring(0, 6),
        avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + tempOpenid, // 使用可靠的头像服务
        gender: 0,
        city: '',
        province: '',
        country: ''
      };
      
      app.globalData.userInfo = userInfo;
      wx.setStorageSync('userInfo', userInfo);
    }
    
    wx.hideLoading();
    wx.showToast({ title: '本地登录成功', icon: 'success' });
    wx.switchTab({ url: '/pages/index/index' });
  },

  // 保存用户信息到数据库（可选）
  saveUserInfo(openid, userInfo) {
    try {
      db.collection('users').where({ openid })
        .get()
        .then(res => {
          if (res.data.length === 0) {
            // 创建新用户
            db.collection('users').add({
              data: {
                openid,
                nickname: userInfo.nickName,
                avatar: userInfo.avatarUrl,
                gender: userInfo.gender,
                city: userInfo.city,
                province: userInfo.province,
                country: userInfo.country,
                createdAt: new Date(),
                updatedAt: new Date()
              }
            }).catch(err => {
              console.error('创建用户失败', err);
            });
          } else {
            // 更新用户信息
            db.collection('users').doc(res.data[0]._id).update({
              data: {
                nickname: userInfo.nickName,
                avatar: userInfo.avatarUrl,
                updatedAt: new Date()
              }
            }).catch(err => {
              console.error('更新用户信息失败', err);
            });
          }
        })
        .catch(err => {
          console.error('查询用户失败', err);
        });
    } catch (error) {
      console.error('保存用户信息失败', error);
    }
  }
});