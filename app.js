App({
  globalData: {
    divinationType: 'time',
    userInfo: null,
    openid: null
  },
  
  onLaunch() {
    // 初始化云开发
    wx.cloud.init({
      env: 'cloud1-2ggmka1w08bab9f4', // 明确指定云开发环境 ID
      traceUser: true
    });
    
    // 检查登录状态（不再强制跳转登录页面）
    this.checkLoginStatus();
  },
  
  checkLoginStatus() {
    const that = this;
    
    wx.getStorage({ 
      key: 'userInfo',
      success: (res) => {
        this.globalData.userInfo = res.data;
      }
    });
    wx.getStorage({ 
      key: 'openid',
      success: (res) => {
        this.globalData.openid = res.data;
        console.log('登录状态：已登录，openid =', res.data);
        // 已登录，跳转到首页
        wx.switchTab({ url: '/pages/index/index' });
      },
      fail: () => {
        // 未登录，停留在登录页面
        console.log('登录状态：未登录，请用户登录');
      }
    });
  },
  
  // 登录方法
  login() {
    return new Promise((resolve, reject) => {
      wx.cloud.callFunction({
        name: 'login',
        success: (res) => {
          console.log('云函数登录成功:', res);
          // 优先从 result.openid 获取，其次从 tcbContext.OPENID 获取
          const openid = res.result.openid || (res.result.tcbContext && res.result.tcbContext.OPENID);
          
          if (openid) {
            this.globalData.openid = openid;
            wx.setStorageSync('openid', openid);
            console.log('登录成功，openid =', openid);
            
            // 同时获取用户信息
            const userInfo = {
              nickName: '微信用户',
              avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + openid,
              gender: 0,
              city: '',
              province: '',
              country: ''
            };
            
            this.globalData.userInfo = userInfo;
            wx.setStorageSync('userInfo', userInfo);
            
            resolve(openid);
          } else {
            console.error('登录失败：无法获取 openid');
            reject(new Error('无法获取 openid'));
          }
        },
        fail: (err) => {
          console.error('登录失败', err);
          reject(err);
        }
      });
    });
  }
})