// admin.js
const db = wx.cloud.database();

Page({
  data: {
    currentTab: 'users', // 默认显示用户管理
    users: [],
    records: [],
    favorites: []
  },

  onLoad() {
    // 添加测试数据
    this.setData({
      records: [
        {
          "_id": "69f0bd6369ad411c00a5b404293d1367",
          "guaName": "山地剥",
          "guaText": "剥。不利有攸往。",
          "lines": [],
          "guaImagePath": "/images/gua/剥.svg",
          "type": "time",
          "question": "测试问题",
          "createdAt": new Date(),
          "userId": "user123"
        },
        {
          "_id": "69f0bd6369ad411c00a5b404293d1368",
          "guaName": "乾卦",
          "guaText": "乾。元亨利贞。",
          "lines": [],
          "guaImagePath": "/images/gua/乾.svg",
          "type": "事业",
          "question": "事业发展",
          "createdAt": new Date(),
          "userId": "user456"
        }
      ],
      favorites: [
        { _id: '1', guaName: '乾卦', createdAt: new Date(), userId: "user123" },
        { _id: '2', guaName: '坤卦', createdAt: new Date(), userId: "user456" }
      ]
    });
    
    this.loadUsers();
    this.loadRecords();
    this.loadFavorites();
  },

  // 切换标签
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
  },

  // 加载用户列表
  loadUsers() {
    db.collection('users').get()
      .then(res => {
        this.setData({ users: res.data });
      })
      .catch(err => {
        console.error('获取用户列表失败', err);
      });
  },

  // 加载卦象记录
  loadRecords() {
    console.log('开始加载卦象记录');
    db.collection('divination_records')
      .orderBy('createdAt', 'desc')
      .get()
      .then(res => {
        console.log('获取卦象记录成功:', res.data);
        this.setData({ records: res.data });
      })
      .catch(err => {
        console.error('获取卦象记录失败', err);
        // 显示错误信息
        wx.showToast({ title: '获取卦象记录失败', icon: 'none' });
      });
  },

  // 加载收藏记录
  loadFavorites() {
    console.log('开始加载收藏记录');
    db.collection('favorites')
      .orderBy('createdAt', 'desc')
      .get()
      .then(res => {
        console.log('获取收藏记录成功:', res.data);
        this.setData({ favorites: res.data });
      })
      .catch(err => {
        console.error('获取收藏记录失败', err);
        // 显示错误信息
        wx.showToast({ title: '获取收藏记录失败', icon: 'none' });
      });
  },

  // 删除用户
  deleteUser(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这个用户吗？',
      success: res => {
        if (res.confirm) {
          db.collection('users').doc(id).remove()
            .then(() => {
              wx.showToast({ title: '删除成功', icon: 'success' });
              this.loadUsers();
            })
            .catch(err => {
              wx.showToast({ title: '删除失败', icon: 'none' });
              console.error('删除用户失败', err);
            });
        }
      }
    });
  },

  // 删除卦象记录
  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条卦象记录吗？',
      success: res => {
        if (res.confirm) {
          db.collection('divination_records').doc(id).remove()
            .then(() => {
              wx.showToast({ title: '删除成功', icon: 'success' });
              this.loadRecords();
            })
            .catch(err => {
              wx.showToast({ title: '删除失败', icon: 'none' });
              console.error('删除卦象记录失败', err);
            });
        }
      }
    });
  },

  // 删除收藏记录
  deleteFavorite(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条收藏记录吗？',
      success: res => {
        if (res.confirm) {
          db.collection('favorites').doc(id).remove()
            .then(() => {
              wx.showToast({ title: '删除成功', icon: 'success' });
              this.loadFavorites();
            })
            .catch(err => {
              wx.showToast({ title: '删除失败', icon: 'none' });
              console.error('删除收藏记录失败', err);
            });
        }
      }
    });
  },

  // 刷新数据
  onPullDownRefresh() {
    this.loadUsers();
    this.loadRecords();
    this.loadFavorites();
    wx.stopPullDownRefresh();
  }
});