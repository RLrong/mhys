// deep-analysis.js
Page({
  data: {
    loading: true,
    question: '',
    guaName: '',
    guaText: '',
    type: '',
    analysisResult: '',
    emotionPrediction: '',
    wealthPrediction: '',
    healthPrediction: '',
    saved: false,
    favorited: false
  },

  onLoad(options) {
    // 接收传递过来的参数
    this.setData({
      question: decodeURIComponent(options.question || ''),
      guaName: decodeURIComponent(options.guaName || ''),
      guaText: decodeURIComponent(options.guaText || ''),
      type: options.type || ''
    });

    // 调用AI API进行分析
    this.analyzeWithAI();
  },

  // 调用AI API进行分析
  analyzeWithAI() {
    const { question, guaName, guaText } = this.data;

    // 构造请求体
    const requestData = {
      model: "doubao-seed-2-0-mini-260215",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `请分析以下卦象并回答用户问题：\n\n用户所问之事：${question}\n\n卦象名称：${guaName}\n\n请按照以下格式回答：\n1. 对用户所问之事的分析\n2. 感情方面的预测\n3. 财运方面的预测\n4. 健康方面的预测`
            }
          ]
        }
      ]
    };

    console.log("请求数据:", requestData);

    // 调用API
    wx.request({
      url: "https://ark.cn-beijing.volces.com/api/v3/responses",
      method: "POST",
      header: {
        "Authorization": "Bearer 72f04d27-4816-4056-aa48-62d56fc8a836",
        "Content-Type": "application/json"
      },
      data: requestData,
      success: (res) => {
        console.log("API调用成功:", res);
        console.log("API响应数据:", res.data);
        this.parseAIResponse(res.data);
      },
      fail: (err) => {
        console.error("API调用失败:", err);
        this.setData({
          loading: false,
          analysisResult: `分析失败：${err.errMsg}`,
          emotionPrediction: "无法预测",
          wealthPrediction: "无法预测",
          healthPrediction: "无法预测"
        });
      }
    });
  },

  // 保存解析结果
  saveAnalysis() {
    const { question, guaName, analysisResult, emotionPrediction, wealthPrediction, healthPrediction } = this.data;

    // 获取 openid
    const openid = getApp().globalData.openid;
    
    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    console.log('保存解析，userId:', openid);
    
    // 保存到数据库
    const db = wx.cloud.database();
    db.collection('divination_records').add({
      data: {
        guaName: guaName,
        guaText: analysisResult,
        analysisResult: analysisResult,
        emotionPrediction: emotionPrediction,
        wealthPrediction: wealthPrediction,
        healthPrediction: healthPrediction,
        type: this.data.type,
        question: question,
        createdAt: new Date(),
        userId: openid
      },
      success: (res) => {
        console.log('保存成功，记录 ID:', res._id);
        wx.showToast({ title: '保存成功', icon: 'success' });
        this.setData({ saved: true });
      },
      fail: err => {
        wx.showToast({ title: '保存失败', icon: 'none' });
        console.error('保存解析失败', err);
      }
    });
  },

  // 收藏解析结果
  favoriteAnalysis() {
    const { question, guaName, analysisResult, emotionPrediction, wealthPrediction, healthPrediction } = this.data;

    // 获取 openid
    const openid = getApp().globalData.openid;
    
    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      setTimeout(() => {
        wx.navigateTo({ url: '/pages/login/login' });
      }, 1500);
      return;
    }

    console.log('收藏解析，userId:', openid);
    
    // 保存到数据库
    const db = wx.cloud.database();
    db.collection('favorites').add({
      data: {
        guaName: guaName,
        guaText: analysisResult,
        analysisResult: analysisResult,
        emotionPrediction: emotionPrediction,
        wealthPrediction: wealthPrediction,
        healthPrediction: healthPrediction,
        type: this.data.type,
        question: question,
        createdAt: new Date(),
        userId: openid
      },
      success: () => {
        wx.showToast({ title: '收藏成功', icon: 'success' });
        this.setData({ favorited: true });
      },
      fail: err => {
        wx.showToast({ title: '收藏失败', icon: 'none' });
        console.error('收藏解析失败', err);
      }
    });
  },

  // 解析AI返回的结果
  parseAIResponse(data) {
    try {
      console.log("完整响应数据:", JSON.stringify(data));
      
      // 检查响应结构
      if (!data || !data.output || !Array.isArray(data.output) || data.output.length === 0) {
        throw new Error("响应结构不正确，缺少output字段");
      }
      
      // 直接使用第二个output对象（索引为1），因为根据日志，这是包含content的对象
      const contentOutput = data.output[1];
      
      if (!contentOutput) {
        throw new Error("响应结构不正确，缺少content字段");
      }
      
      if (!contentOutput.content || !Array.isArray(contentOutput.content) || contentOutput.content.length === 0) {
        throw new Error("响应结构不正确，缺少content字段");
      }
      
      if (!contentOutput.content[0] || !contentOutput.content[0].text) {
        throw new Error("响应结构不正确，缺少text字段");
      }
      
      // 提取AI的回答
      const aiResponse = contentOutput.content[0].text;
      console.log("AI回答:", aiResponse);

      // 解析回答内容
      const lines = aiResponse.split('\n');
      let analysisResult = '';
      let emotionPrediction = '';
      let wealthPrediction = '';
      let healthPrediction = '';

      let currentSection = '';

      for (const line of lines) {
        const trimmedLine = line.trim();
        
        if (trimmedLine.startsWith('1.') || trimmedLine.includes('对用户所问之事的分析')) {
          currentSection = 'analysis';
          // 提取标题后的内容（如果有）
          const content = trimmedLine.replace(/^1\.\s*对用户所问之事的分析：?/i, '').trim();
          if (content) {
            analysisResult = content;
          }
        } else if (trimmedLine.startsWith('2.') || trimmedLine.includes('感情方面的预测')) {
          currentSection = 'emotion';
          // 提取标题后的内容（如果有）
          const content = trimmedLine.replace(/^2\.\s*感情方面的预测：?/i, '').trim();
          if (content) {
            emotionPrediction = content;
          }
        } else if (trimmedLine.startsWith('3.') || trimmedLine.includes('财运方面的预测')) {
          currentSection = 'wealth';
          // 提取标题后的内容（如果有）
          const content = trimmedLine.replace(/^3\.\s*财运方面的预测：?/i, '').trim();
          if (content) {
            wealthPrediction = content;
          }
        } else if (trimmedLine.startsWith('4.') || trimmedLine.includes('健康方面的预测')) {
          currentSection = 'health';
          // 提取标题后的内容（如果有）
          const content = trimmedLine.replace(/^4\.\s*健康方面的预测：?/i, '').trim();
          if (content) {
            healthPrediction = content;
          }
        } else if (trimmedLine !== '' && !trimmedLine.includes('注：') && !trimmedLine.includes('仅供参考')) {
          // 收集当前部分的内容
          switch (currentSection) {
            case 'analysis':
              analysisResult += (analysisResult ? ' ' : '') + trimmedLine;
              break;
            case 'emotion':
              emotionPrediction += (emotionPrediction ? ' ' : '') + trimmedLine;
              break;
            case 'wealth':
              wealthPrediction += (wealthPrediction ? ' ' : '') + trimmedLine;
              break;
            case 'health':
              healthPrediction += (healthPrediction ? ' ' : '') + trimmedLine;
              break;
          }
        } else if (trimmedLine.includes('注：') || trimmedLine.includes('仅供参考')) {
          // 添加注释到健康预测部分
          healthPrediction += '\n' + trimmedLine;
        }
      }

      // 更新数据
      this.setData({
        loading: false,
        analysisResult: analysisResult.trim(),
        emotionPrediction: emotionPrediction.trim(),
        wealthPrediction: wealthPrediction.trim(),
        healthPrediction: healthPrediction.trim()
      });
    } catch (error) {
      console.error("解析AI响应失败:", error);
      this.setData({
        loading: false,
        analysisResult: `分析失败：${error.message}`,
        emotionPrediction: "无法预测",
        wealthPrediction: "无法预测",
        healthPrediction: "无法预测"
      });
    }
  }
});