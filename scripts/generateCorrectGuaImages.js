// 修正后的六十四卦SVG生成脚本
const fs = require('fs');
const path = require('path');

// 八卦符号定义（标准结构）
const trigramSymbols = {
  '乾': ['—', '—', '—'],      // 阳阳阳
  '兑': ['– –','—', '—',],    // 阴阳阳
  '离': ['—', '– –', '—'],    // 阳阴阳
  '震': ['– –', '– –', '—'],    // 阴阴阳
  '巽': ['—', '—','– –'],    // 阳阳阴
  '坎': ['– –','—', '– –'],    // 阴阳阴
  '艮': ['—', '– –', '– –'],    // 阳阴阴
  '坤': ['– –', '– –', '– –'] // 阴阴阴
};

// 生成单个爻线的SVG
function generateYaoLine(isYang, yPos) {
  if (isYang) {
    return `<line x1="50" y1="${yPos}" x2="150" y2="${yPos}" stroke="#000" stroke-width="3"/>`;
  } else {
    return `<line x1="50" y1="${yPos}" x2="90" y2="${yPos}" stroke="#000" stroke-width="3"/>
<line x1="110" y1="${yPos}" x2="150" y2="${yPos}" stroke="#000" stroke-width="3"/>`;
  }
}

// 生成卦象SVG内容
function generateGuaSvg(guaName, upperTrigram, lowerTrigram) {
  const upperLines = trigramSymbols[upperTrigram];
  const lowerLines = trigramSymbols[lowerTrigram];

  let yaoLines = '';
  let yPos = 60;

  // 上卦（上面三个爻）
  for (let i = 0; i < 3; i++) {
    const isYang = upperLines[i] === '—';
    yaoLines += generateYaoLine(isYang, yPos) + '\n  ';
    yPos += 40;
  }

  // 下卦（下面三个爻）
  for (let i = 0; i < 3; i++) {
    const isYang = lowerLines[i] === '—';
    yaoLines += generateYaoLine(isYang, yPos) + '\n  ';
    yPos += 40;
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="200" height="300" viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="300" fill="#fff"/>
  <text x="100" y="30" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#000">${guaName}</text>
  <!-- 六爻线 -->
  ${yaoLines.trim()}
</svg>`;
}

// 创建卦象文件
function createAllGuaFiles() {
  const guaDir = path.join(__dirname, '../images/gua');

  // 确保目录存在
  if (!fs.existsSync(guaDir)) {
    fs.mkdirSync(guaDir, { recursive: true });
  }

  // 六十四卦列表（简化版，只包含关键卦象验证）
  const hexagrams = [
    { name: "乾为天", upper: "乾", lower: "乾", file: "天.svg" },
    { name: "泽天夬", upper: "兑", lower: "乾", file: "夬.svg" },
    { name: "火天大有", upper: "离", lower: "乾", file: "大有.svg" },
    { name: "天火同人", upper: "乾", lower: "离", file: "同人.svg" },
    { name: "雷天大壮", upper: "震", lower: "乾", file: "大壮.svg" },
    { name: "地天泰", upper: "坤", lower: "乾", file: "泰.svg" }
  ];

  hexagrams.forEach(gua => {
    const filePath = path.join(guaDir, gua.file);
    const svgContent = generateGuaSvg(gua.name, gua.upper, gua.lower);
    fs.writeFileSync(filePath, svgContent, 'utf8');
    console.log(`✓ 创建: ${gua.file} (${gua.name})`);
  });

  console.log('卦象文件生成完成！');
}

// 运行脚本
createAllGuaFiles();
