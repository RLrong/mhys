// my.js
const db = wx.cloud.database();

Page({
  data: {
    userInfo: {
      name: '用户',
      records: 0,
      favorites: 0,
      shares: 0
    },
    currentTab: 'records', // 默认显示历史记录
    records: [],
    favorites: [],
    expandedItems: {} // 存储展开状态的对象
  },

  onLoad() {
    this.loadRecords();
    this.loadFavorites();
  },

  onShow() {
    // 每次页面显示时更新数据
    this.loadRecords();
    this.loadFavorites();
    this.updateUserInfo();
  },

  // 登录方法
  login() {
    const app = getApp();
    wx.showLoading({ title: '登录中...' });
    app.login()
      .then(openid => {
        wx.hideLoading();
        wx.showToast({ title: '登录成功', icon: 'success' });
        this.updateUserInfo();
      })
      .catch(err => {
        wx.hideLoading();
        wx.showToast({ title: '登录失败', icon: 'none' });
        console.error('登录失败', err);
      });
  },

  // 更新用户信息
  updateUserInfo() {
    const appInstance = getApp();
    const openid = appInstance.globalData.openid;
    const userInfo = appInstance.globalData.userInfo;
    
    if (userInfo) {
      this.setData({
        'userInfo.name': userInfo.nickName || '用户',
        'userInfo.avatar': userInfo.avatarUrl
      });
    } else if (openid) {
      db.collection('users').where({ openid })
        .get()
        .then(res => {
          if (res.data.length > 0) {
            const user = res.data[0];
            this.setData({
              'userInfo.name': user.nickname || '用户',
              'userInfo.avatar': user.avatar
            });
          }
        })
        .catch(err => {
          console.error('获取用户信息失败', err);
        });
    }
  },

  // 加载历史记录
  loadRecords() {
    const app = getApp();
    const openid = app.globalData.openid;
    
    // 如果没有 openid，不加载数据
    if (!openid) {
      console.log('未登录，不加载历史记录');
      this.setData({
        records: [],
        'userInfo.records': 0
      });
      return;
    }
    
    console.log('加载历史记录，userId:', openid);
    
    db.collection('divination_records')
      .where({ userId: openid })
      .orderBy('createdAt', 'desc')
      .get()
      .then(res => {
        console.log('历史记录数量:', res.data.length);
        this.setData({
          records: res.data,
          'userInfo.records': res.data.length
        });
      })
      .catch(err => {
        console.error('获取历史记录失败', err);
      });
  },

  // 加载收藏
  loadFavorites() {
    const app = getApp();
    const openid = app.globalData.openid;
    
    // 如果没有 openid，不加载数据
    if (!openid) {
      console.log('未登录，不加载收藏');
      this.setData({
        favorites: [],
        'userInfo.favorites': 0
      });
      return;
    }
    
    console.log('加载收藏，userId:', openid);
    
    db.collection('favorites')
      .where({ userId: openid })
      .orderBy('createdAt', 'desc')
      .get()
      .then(res => {
        console.log('收藏数量:', res.data.length);
        this.setData({
          favorites: res.data,
          'userInfo.favorites': res.data.length
        });
      })
      .catch(err => {
        console.error('获取收藏失败', err);
      });
  },
  
  onReady() {
    
  },
  
  onHide() {
    
  },
  
  onUnload() {
    
  },
  
  onPullDownRefresh() {
    
  },
  
  onReachBottom() {
    
  },
  
  onShareAppMessage() {
    return {
      title: '梅花易数',
      path: '/pages/meihua/meihua'
    };
  },
  
  // 页面相关事件处理函数
  handleTap(event) {
    const target = event.currentTarget.dataset.target;
    console.log('点击了:', target);
  },

  // 切换标签
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
  },

  // 删除历史记录
  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条记录吗？',
      success: res => {
        if (res.confirm) {
          db.collection('divination_records').doc(id).remove()
            .then(() => {
              wx.showToast({ title: '删除成功', icon: 'success' });
              this.loadRecords();
            })
            .catch(err => {
              wx.showToast({ title: '删除失败', icon: 'none' });
              console.error('删除记录失败', err);
            });
        }
      }
    });
  },

  // 删除收藏
  deleteFavorite(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要取消收藏吗？',
      success: res => {
        if (res.confirm) {
          db.collection('favorites').doc(id).remove()
            .then(() => {
              wx.showToast({ title: '取消收藏成功', icon: 'success' });
              this.loadFavorites();
            })
            .catch(err => {
              wx.showToast({ title: '取消收藏失败', icon: 'none' });
              console.error('取消收藏失败', err);
            });
        }
      }
    });
  },

  // 刷新数据
  onPullDownRefresh() {
    this.loadRecords();
    this.loadFavorites();
    wx.stopPullDownRefresh();
  },

  // 编辑昵称
  editNickName() {
    const that = this;
    const currentName = this.data.userInfo.name;
    
    wx.showModal({
      title: '修改昵称',
      editable: true,
      placeholderText: '请输入新昵称（最多 10 个字）',
      content: currentName,
      success(res) {
        if (res.confirm) {
          const newName = res.content || '微信用户';
          if (newName.length > 10) {
            wx.showToast({ title: '昵称太长', icon: 'none' });
            return;
          }
          
          wx.showLoading({ title: '保存中...' });
          that.updateUserInfoToDB({ nickName: newName });
        }
      }
    });
  },

  // 上传头像
  uploadAvatar() {
    const that = this;
    
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      sizeType: ['compressed'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        wx.showLoading({ title: '上传中...' });
        
        // 上传头像到云存储
        wx.cloud.uploadFile({
          cloudPath: `avatars/${getApp().globalData.openid || 'anonymous'}_${Date.now()}.jpg`,
          filePath: tempFilePath,
          success: (uploadRes) => {
            const avatarUrl = uploadRes.fileID;
            that.updateUserInfoToDB({ avatarUrl: avatarUrl });
          },
          fail: (err) => {
            wx.hideLoading();
            wx.showToast({ title: '上传失败', icon: 'none' });
            console.error('上传头像失败:', err);
          }
        });
      },
      fail: (err) => {
        console.error('选择图片失败:', err);
      }
    });
  },

  // 预览头像
  previewAvatar() {
    const that = this;
    const avatarUrl = this.data.userInfo.avatar;
    
    if (avatarUrl) {
      // 显示操作菜单
      wx.showActionSheet({
        itemList: ['更换头像', '查看大图'],
        success: (res) => {
          if (res.tapIndex === 0) {
            // 更换头像
            that.uploadAvatar();
          } else if (res.tapIndex === 1) {
            // 查看大图
            wx.previewImage({
              urls: [avatarUrl],
              current: avatarUrl
            });
          }
        }
      });
    } else {
      // 没有头像时，直接提示上传
      wx.showActionSheet({
        itemList: ['上传头像'],
        success: (res) => {
          that.uploadAvatar();
        }
      });
    }
  },

  // 切换解析结果的展开/收起状态
  toggleAnalysis(e) {
    const id = e.currentTarget.dataset.id;
    const expandedItems = { ...this.data.expandedItems };
    expandedItems[id] = !expandedItems[id];
    this.setData({ expandedItems });
  },

  // 更新用户信息到数据库
  updateUserInfoToDB(updateData) {
    const app = getApp();
    const openid = app.globalData.openid;
    
    if (!openid) {
      wx.hideLoading();
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }
    
    console.log('准备更新用户信息，openid:', openid, '更新数据:', updateData);
    
    // 先检查用户是否存在
    db.collection('users').where({ openid }).get().then(res => {
      console.log('查询用户结果:', res);
      
      if (res.data.length > 0) {
        // 用户存在，更新
        const userId = res.data[0]._id;
        const updatePayload = {};
        
        if (updateData.nickName) {
          updatePayload.nickname = updateData.nickName;
        }
        if (updateData.avatarUrl) {
          updatePayload.avatar = updateData.avatarUrl;
        }
        updatePayload.updatedAt = new Date();
        
        console.log('更新用户，ID:', userId, '数据:', updatePayload);
        
        return db.collection('users').doc(userId).update({
          data: updatePayload
        });
      } else {
        // 用户不存在，创建
        const newUser = {
          openid,
          nickname: updateData.nickName || '微信用户',
          avatar: updateData.avatarUrl || '',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        
        console.log('创建新用户:', newUser);
        
        return db.collection('users').add({
          data: newUser
        });
      }
    }).then(() => {
      console.log('更新成功');
      
      // 更新 globalData
      if (app.globalData.userInfo) {
        if (updateData.nickName) {
          app.globalData.userInfo.nickName = updateData.nickName;
        }
        if (updateData.avatarUrl) {
          app.globalData.userInfo.avatarUrl = updateData.avatarUrl;
        }
      }
      
      wx.hideLoading();
      wx.showToast({ title: '保存成功', icon: 'success' });
      
      // 更新页面显示
      this.updateUserInfo();
    }).catch(err => {
      console.error('更新用户信息失败:', err);
      wx.hideLoading();
      wx.showToast({ 
        title: '保存失败：' + (err.errMsg || '未知错误'), 
        icon: 'none' 
      });
    });
  }
});
