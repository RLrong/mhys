// 引入卦象数据
const guaData = require('../../utils/guaData.js');
const guaImages = require('../../utils/guaImages.js');
const app = getApp();
const db = wx.cloud.database();

Page({
    data: {
      currentTab: 'time', // 默认起卦
      firstNum: '',
      secondNum: '',
      thirdNum: '',
      question: '',
      currentTime: '',
      // 时间选择相关
      showCustomTimePicker: false,
      customDate: '',
      customTime: '',
      // 时间起卦结果状态
      timeGuaResult: {
        showResult: false,
        guaName: '',
        guaText: '',
        lines: [],
        guaImagePath: '',
        saved: false,
        favorited: false
      },
      // 数字起卦结果状态
      numberGuaResult: {
        showResult: false,
        guaName: '',
        guaText: '',
        lines: [],
        guaImagePath: '',
        saved: false,
        favorited: false
      }
    },
  
    onLoad() {
      this.updateCurrentTime();
    },

    onShow() {
      const divinationType = app.globalData.divinationType;
      if (divinationType) {
        this.setData({ currentTab: divinationType });
        if (divinationType === 'time') {
          this.updateCurrentTime();
        }
      }
    },
  
    updateCurrentTime() {
      const now = new Date();
      const year = now.getFullYear();
      const month = now.getMonth() + 1;
      const day = now.getDate();
      const hour = now.getHours();
      const minute = now.getMinutes();
      this.setData({
        currentTime: `${year}年${month}月${day}日 ${hour}:${minute.toString().padStart(2, '0')}时`
      });
    },
  
    switchTab(e) {
      const type = e.currentTarget.dataset.type;
      this.setData({ currentTab: type });
      if (type === 'time') this.updateCurrentTime();
    },
  
    // 输入处理（仅数字起卦需要）
    onInputFirst(e) { this.setData({ firstNum: e.detail.value }); },
    onInputSecond(e) { this.setData({ secondNum: e.detail.value }); },
    onInputThird(e) { this.setData({ thirdNum: e.detail.value }); },
    onInputQuestion(e) { this.setData({ question: e.detail.value }); },
  
    // 起卦主入口：根据 tab 分发
    onStart() {
      if (this.data.currentTab === 'time') {
        this.onStartTimeDivination();
      } else {
        this.onStartDivination();
      }
    },
  
    // 时间起卦逻辑（精简版）
    onStartTimeDivination() {
        // 使用当前选择的时间
        let dateToUse;
        if (this.data.customDate && this.data.customTime) {
          // 使用自定义时间
          const [year, month, day] = this.data.customDate.split('-').map(Number);
          const [hour] = this.data.customTime.split(':').map(Number);
          dateToUse = new Date(year, month - 1, day, hour, 0, 0);
        } else {
          // 使用当前时间
          dateToUse = new Date();
        }
        
        const y = dateToUse.getFullYear(), m = dateToUse.getMonth() + 1, d = dateToUse.getDate(), h = dateToUse.getHours();
      
        const earthlyBranches = [4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3];
        const getBranch = (h) => {
          if (h >= 23 || h < 1) return earthlyBranches[11];
          return earthlyBranches[Math.floor((h + 1) / 2) % 12];
        };
      
        const yb = getBranch(y % 60);
        const hb = getBranch(h);
        const upper = (yb + m + d) % 8;
        const lower = (yb + m + d + hb) % 8;
        const line = ((yb + m + d + hb) % 6) + 1;
      
        this.showTimeGuaResult(upper, lower, line);
      },
  
    // 数字起卦逻辑
    onStartDivination() {
        const { firstNum, secondNum, thirdNum } = this.data;
        if (!firstNum) {
          wx.showToast({ title: '请填写第一个数', icon: 'none' });
          return;
        }
        if (!secondNum) {
            wx.showToast({ title: '请填写第二个数', icon: 'none' });
            return;
          }
          if (!thirdNum) {
            wx.showToast({ title: '请填写第三个数', icon: 'none' });
            return;
          }
      
        const n1 = parseInt(firstNum) || 1;
        const n2 = parseInt(secondNum) || 1;
        const n3 = parseInt(thirdNum) || 1;
      
        // 修正：第一个数对应上卦，第二个数对应下卦，符合标准六十四卦索引规则
        // 上卦索引 = (n1 - 1) % 8
        // 下卦索引 = (n2 - 1) % 8
        // 索引 = 上卦索引 × 8 + 下卦索引
        const upper = (n1 - 1) % 8;
        const lower = (n2 - 1) % 8;
        const line = n3 % 6 || 6;
      
        // 验证：当n1=1, n2=3时，upper=0, lower=2, index=0*8+2=2 → 应该是"天火同人"
        // 但当前guaNames[2]是"火天大有"，说明guaNames数组需要调整
        
        this.showNumberGuaResult(upper, lower, line);
      },
  
    // 时间起卦结果展示
    showTimeGuaResult(upper, lower, line) {
      // 使用外部存储的卦象数据
      const name = guaData.getGuaName(upper, lower);
      const text = guaData.getGuaText(upper, lower);
      const imagePath = guaImages.getImagePath(name);
    
      // 生成六爻（从上到下：初爻在底 → 显示时倒序）
      const lines = [];
      for (let i = 6; i >= 1; i--) {
        const isMoving = i === line;
        lines.push({
          symbol: isMoving ? '⚊' : '⚋',
          isMoving: isMoving,
          desc: `${i}爻${isMoving ? '（动）' : ''}：${guaData.getLineDesc(upper, lower, i)}`
        });
      }
    
      this.setData({
        'timeGuaResult.showResult': true,
        'timeGuaResult.guaName': name,
        'timeGuaResult.guaText': text,
        'timeGuaResult.lines': lines,
        'timeGuaResult.guaImagePath': imagePath
      });
    },
    
    // 数字起卦结果展示
    showNumberGuaResult(upper, lower, line) {
      // 使用外部存储的卦象数据
      const name = guaData.getGuaName(upper, lower);
      const text = guaData.getGuaText(upper, lower);
      const imagePath = guaImages.getImagePath(name);
    
      // 生成六爻（从上到下：初爻在底 → 显示时倒序）
      const lines = [];
      for (let i = 6; i >= 1; i--) {
        const isMoving = i === line;
        const baseDesc = guaData.getLineDesc(upper, lower, i);
        lines.push({
          symbol: isMoving ? '⚊' : '⚋',
          isMoving: isMoving,
          desc: isMoving ? `${i}爻（动）：${baseDesc}` : `${i}爻：${baseDesc}`
        });
      }
    
      this.setData({
        'numberGuaResult.showResult': true,
        'numberGuaResult.guaName': name,
        'numberGuaResult.guaText': text,
        'numberGuaResult.lines': lines,
        'numberGuaResult.guaImagePath': imagePath
      });
    },
    
    // 时间选择方法
    toggleCustomTimePicker() {
      this.setData({ showCustomTimePicker: !this.data.showCustomTimePicker });
    },

    setTimeToNow() {
      this.updateCurrentTime();
      this.setData({ showCustomTimePicker: false });
    },

    // 时间选择方法（保留原逻辑）
    setTimeToCustom() {
      this.setData({ showCustomTimePicker: true });
    },
    
    setCustomTime(date) {
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      const hour = date.getHours();
      
      this.setData({
        currentTime: `${year}年${month}月${day}日 ${hour}时`,
        customDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        customTime: `${String(hour).padStart(2, '0')}:00`,
        showCustomTimePicker: false
      });
    },
    
    onDateChange(e) {
      const date = e.detail.value;
      this.setData({ customDate: date });
    },
    
    onTimeChange(e) {
      const time = e.detail.value;
      this.setData({ customTime: time });
    },

    // 保存卦象到历史记录
    saveGuaResult() {
      const result = this.data.currentTab === 'time' ? this.data.timeGuaResult : this.data.numberGuaResult;
      
      if (!result.showResult) {
        wx.showToast({ title: '暂无卦象可保存', icon: 'none' });
        return;
      }

      // 获取 openid，确保使用正确的 userId
      const openid = getApp().globalData.openid;
      
      if (!openid) {
        wx.showToast({ title: '请先登录', icon: 'none' });
        // 跳转到登录页面
        setTimeout(() => {
          wx.navigateTo({ url: '/pages/login/login' });
        }, 1500);
        return;
      }

      console.log('保存卦象，userId:', openid);
      
      // 保存到数据库
      db.collection('divination_records').add({
        data: {
          guaName: result.guaName,
          guaText: result.guaText,
          lines: result.lines,
          guaImagePath: result.guaImagePath,
          type: this.data.currentTab,
          question: this.data.question,
          createdAt: new Date(),
          userId: openid  // 使用 openid 作为 userId
        },
        success: (res) => {
          console.log('保存成功，记录 ID:', res._id);
          wx.showToast({ title: '保存成功', icon: 'success' });
          if (this.data.currentTab === 'time') {
            this.setData({ 'timeGuaResult.saved': true });
          } else {
            this.setData({ 'numberGuaResult.saved': true });
          }
        },
        fail: err => {
          wx.showToast({ title: '保存失败', icon: 'none' });
          console.error('保存卦象失败', err);
        }
      });
    },

    // 收藏卦象
    favoriteGuaResult() {
      const result = this.data.currentTab === 'time' ? this.data.timeGuaResult : this.data.numberGuaResult;
      
      if (!result.showResult) {
        wx.showToast({ title: '暂无卦象可收藏', icon: 'none' });
        return;
      }

      // 获取 openid，确保使用正确的 userId
      const openid = getApp().globalData.openid;
      
      if (!openid) {
        wx.showToast({ title: '请先登录', icon: 'none' });
        setTimeout(() => {
          wx.navigateTo({ url: '/pages/login/login' });
        }, 1500);
        return;
      }

      console.log('收藏卦象，userId:', openid);
      
      // 保存到数据库
      db.collection('favorites').add({
        data: {
          guaName: result.guaName,
          guaText: result.guaText,
          lines: result.lines,
          guaImagePath: result.guaImagePath,
          type: this.data.currentTab,
          question: this.data.question,
          createdAt: new Date(),
          userId: openid  // 使用 openid 作为 userId
        },
        success: () => {
          wx.showToast({ title: '收藏成功', icon: 'success' });
          if (this.data.currentTab === 'time') {
            this.setData({ 'timeGuaResult.favorited': true });
          } else {
            this.setData({ 'numberGuaResult.favorited': true });
          }
        },
        fail: err => {
          wx.showToast({ title: '收藏失败', icon: 'none' });
          console.error('收藏卦象失败', err);
        }
      });
    },

    // 跳转到深度解析页面
    goToDeepAnalysis() {
      const result = this.data.currentTab === 'time' ? this.data.timeGuaResult : this.data.numberGuaResult;
      
      if (!result.showResult) {
        wx.showToast({ title: '暂无卦象可解析', icon: 'none' });
        return;
      }

      // 导航到深度解析页面，并传递必要的参数
      wx.navigateTo({
        url: `/pages/deep-analysis/deep-analysis?guaName=${encodeURIComponent(result.guaName)}&guaText=${encodeURIComponent(result.guaText)}&question=${encodeURIComponent(this.data.question)}&type=${this.data.currentTab}`
      });
    }

  });
  