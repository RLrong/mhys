const fs = require('fs');
const path = require('path');

// 八卦符号定义（按用户指定的正确结构）
const trigramSymbols = {
  '乾': ['—', '—', '—'],
  '兑': ['– –', '—', '—'],
  '离': ['—', '– –', '—'],
  '震': ['– –', '– –', '—'],
  '巽': ['—', '—', '– –'],
  '坎': ['– –', '—', '– –'],
  '艮': ['—', '– –', '– –'],
  '坤': ['– –', '– –', '– –']
};

function generateYaoLine(isYang, yPos) {
  if (isYang) {
    return `<line x1="50" y1="${yPos}" x2="150" y2="${yPos}" stroke="#000" stroke-width="3"/>`;
  } else {
    return `<line x1="50" y1="${yPos}" x2="90" y2="${yPos}" stroke="#000" stroke-width="3"/>
<line x1="110" y1="${yPos}" x2="150" y2="${yPos}" stroke="#000" stroke-width="3"/>`;
  }
}

function generateGuaSvg(guaName, upper, lower) {
  let yaoLines = '', yPos = 60;
  
  // 上卦三个爻
  for (let i = 0; i < 3; i++) {
    const isYang = trigramSymbols[upper][i] === '—';
    yaoLines += generateYaoLine(isYang, yPos) + '\n';
    yPos += 40;
  }
  
  // 下卦三个爻
  for (let i = 0; i < 3; i++) {
    const isYang = trigramSymbols[lower][i] === '—';
    yaoLines += generateYaoLine(isYang, yPos) + '\n';
    yPos += 40;
  }
  
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="200" height="300" viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="300" fill="#fff"/>
  <text x="100" y="30" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#000">${guaName}</text>
  ${yaoLines.trim()}
</svg>`;
}

// 后32卦列表（33-64）
const hexagrams = [
  { name: "天风姤", upper: "乾", lower: "巽", file: "姤.svg" },
  { name: "泽风大过", upper: "兑", lower: "巽", file: "大过.svg" },
  { name: "火风鼎", upper: "离", lower: "巽", file: "鼎.svg" },
  { name: "雷风恒", upper: "震", lower: "巽", file: "恒.svg" },
  { name: "巽为风", upper: "巽", lower: "巽", file: "巽.svg" },
  { name: "水风井", upper: "坎", lower: "巽", file: "井.svg" },
  { name: "山风蛊", upper: "艮", lower: "巽", file: "蛊.svg" },
  { name: "地风升", upper: "坤", lower: "巽", file: "升.svg" },
  { name: "天水讼", upper: "乾", lower: "坎", file: "讼.svg" },
  { name: "泽水困", upper: "兑", lower: "坎", file: "困.svg" },
  { name: "火水未济", upper: "离", lower: "坎", file: "未济.svg" },
  { name: "雷水解", upper: "震", lower: "坎", file: "解.svg" },
  { name: "风水涣", upper: "巽", lower: "坎", file: "涣.svg" },
  { name: "坎为水", upper: "坎", lower: "坎", file: "坎.svg" },
  { name: "山水蒙", upper: "艮", lower: "坎", file: "蒙.svg" },
  { name: "地水师", upper: "坤", lower: "坎", file: "师.svg" },
  { name: "天山遁", upper: "乾", lower: "艮", file: "遁.svg" },
  { name: "泽山咸", upper: "兑", lower: "艮", file: "咸.svg" },
  { name: "火山旅", upper: "离", lower: "艮", file: "旅.svg" },
  { name: "雷山小过", upper: "震", lower: "艮", file: "小过.svg" },
  { name: "风山渐", upper: "巽", lower: "艮", file: "渐.svg" },
  { name: "水山蹇", upper: "坎", lower: "艮", file: "蹇.svg" },
  { name: "艮为山", upper: "艮", lower: "艮", file: "艮.svg" },
  { name: "地山谦", upper: "坤", lower: "艮", file: "谦.svg" },
  { name: "天地否", upper: "乾", lower: "坤", file: "否.svg" },
  { name: "泽地萃", upper: "兑", lower: "坤", file: "萃.svg" },
  { name: "火地晋", upper: "离", lower: "坤", file: "晋.svg" },
  { name: "雷地豫", upper: "震", lower: "坤", file: "豫.svg" },
  { name: "风地观", upper: "巽", lower: "坤", file: "观.svg" },
  { name: "水地比", upper: "坎", lower: "坤", file: "比.svg" },
  { name: "山地剥", upper: "艮", lower: "坤", file: "剥.svg" },
  { name: "坤为地", upper: "坤", lower: "坤", file: "坤.svg" }
];

const guaDir = path.join(__dirname, '../images/gua');
if (!fs.existsSync(guaDir)) {
  fs.mkdirSync(guaDir, { recursive: true });
}

hexagrams.forEach(gua => {
  try {
    const svgContent = generateGuaSvg(gua.name, gua.upper, gua.lower);
    fs.writeFileSync(path.join(guaDir, gua.file), svgContent, 'utf8');
    console.log(`✓ ${gua.file} (${gua.name})`);
  } catch (error) {
    console.error(`✗ ${gua.file} 错误: ${error.message}`);
  }
});

console.log('后32卦生成完成！总计64卦全部生成完毕。');