const app = getApp();

Page({
  data: {},

  goToMeihua() {
    wx.switchTab({
      url: '/pages/meihua/meihua'
    });
  },

  goToTimeDivination() {
    app.globalData.divinationType = 'time';
    wx.switchTab({
      url: '/pages/meihua/meihua'
    });
  },

  goToNumberDivination() {
    app.globalData.divinationType = 'number';
    wx.switchTab({
      url: '/pages/meihua/meihua'
    });
  }
});