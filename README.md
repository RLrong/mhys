# 梅花易数卦象存储系统使用说明

## 系统架构

本系统采用模块化设计，将卦象数据分离存储，便于维护和扩展：

### 1. 数据存储文件
- `utils/guaData.js` - 基础卦象数据（名称、解释等）
- `utils/guaImages.js` - 卦象图片路径映射
- `utils/completeGuaData.js` - 完整卦象数据库（可选）

### 2. 图片资源目录
- `images/gua/` - 存放卦象SVG图片文件

## 使用方法

### 在页面中引入数据
```javascript
const guaData = require('../../utils/guaData.js');
const guaImages = require('../../utils/guaImages.js');
```

### 获取卦象信息
```javascript
// 获取卦象名称
const guaName = guaData.getGuaName(upper, lower);

// 获取卦象解释
const guaText = guaData.getGuaText(upper, lower);

// 获取卦象图片路径
const imagePath = guaImages.getImagePath(guaName);
```

### 在WXML中显示
```xml
<view class="gua-result" wx:if="{{showResult}}">
  <view class="gua-name">{{guaName}}</view>
  
  <!-- 卦象图片 -->
  <view class="gua-image-container" wx:if="{{guaImagePath}}">
    <image class="gua-image" src="{{guaImagePath}}" mode="aspectFit" />
  </view>
  
  <!-- 六爻显示 -->
  <view class="hexagram">
    <view class="line" wx:for="{{lines}}" wx:key="index">
      <text class="yao">{{item.symbol}}</text>
      <text class="line-desc">{{item.desc}}</text>
    </view>
  </view>
  
  <view class="gua-text">{{guaText}}</view>
</view>
```

## 扩展指南

### 1. 添加新的卦象图片
1. 在 `images/gua/` 目录下创建SVG文件
2. 在 `utils/guaImages.js` 的 `imageMap` 中添加映射关系

### 2. 丰富卦象解释
在 `utils/guaData.js` 的 `guaTexts` 对象中添加更多卦象的详细解释

### 3. 自定义爻辞
修改 `utils/guaData.js` 中的 `getLineDesc` 方法，根据不同卦象返回特定的爻辞

## 文件结构
```
miniprogram-1/
├── utils/
│   ├── guaData.js          # 基础卦象数据
│   ├── guaImages.js        # 图片路径映射
│   └── completeGuaData.js  # 完整卦象数据库
├── images/
│   └── gua/               # 卦象图片目录
│       ├── qian.svg       # 乾卦
│       ├── kun.svg        # 坤卦
│       └── default.svg    # 默认图片
└── pages/
    └── meihua/
        ├── meihua.js      # 页面逻辑
        ├── meihua.wxml    # 页面结构
        └── meihua.wxss    # 页面样式
```

## 注意事项
1. SVG图片建议统一尺寸（如200x300）
2. 图片命名采用拼音，与卦象名称对应
3. 可以逐步完善卦象数据库，不必一次性完成所有卦象