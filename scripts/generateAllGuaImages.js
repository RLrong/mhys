// 批量生成所有六十四卦SVG文件的脚本
const fs = require('fs');
const path = require('path');

// 八卦符号定义（Unicode六爻符号）
const trigramSymbols = {
  '乾': ['—', '—', '—'],      // 全阳 ⚊⚊⚊
  '兑': ['—', '—', '– –'],    // 上阴 ⚊⚊⚋
  '离': ['—', '– –', '—'],    // 中阴 ⚊⚋⚊
  '震': ['– –', '—', '—'],    // 下阴 ⚋⚊⚊
  '巽': ['– –', '—', '—'],    // 下阴 ⚋⚊⚊
  '坎': ['—', '– –', '—'],    // 中阴 ⚊⚋⚊
  '艮': ['—', '—', '– –'],    // 上阴 ⚊⚊⚋
  '坤': ['– –', '– –', '– –'] // 全阴 ⚋⚋⚋
};

// 六十四卦完整列表
const hexagrams = [
  // 上乾下乾系列
  { name: "乾为天", upper: "乾", lower: "乾", file: "天.svg" },
  { name: "泽天夬", upper: "兑", lower: "乾", file: "夬.svg" },
  { name: "火天大有", upper: "离", lower: "乾", file: "大有.svg" },
  { name: "雷天大壮", upper: "震", lower: "乾", file: "大壮.svg" },
  { name: "风天小畜", upper: "巽", lower: "乾", file: "小畜.svg" },
  { name: "水天需", upper: "坎", lower: "乾", file: "需.svg" },
  { name: "山天大畜", upper: "艮", lower: "乾", file: "大畜.svg" },
  { name: "地天泰", upper: "坤", lower: "乾", file: "泰.svg" },
  
  // 上兑下系列
  { name: "天泽履", upper: "乾", lower: "兑", file: "履.svg" },
  { name: "兑为泽", upper: "兑", lower: "兑", file: "兑.svg" },
  { name: "火泽睽", upper: "离", lower: "兑", file: "睽.svg" },
  { name: "雷泽归妹", upper: "震", lower: "兑", file: "归妹.svg" },
  { name: "风泽中孚", upper: "巽", lower: "兑", file: "中孚.svg" },
  { name: "水泽节", upper: "坎", lower: "兑", file: "节.svg" },
  { name: "山泽损", upper: "艮", lower: "兑", file: "损.svg" },
  { name: "地泽临", upper: "坤", lower: "兑", file: "临.svg" },
  
  // 上离下系列
  { name: "天火同人", upper: "乾", lower: "离", file: "同人.svg" },
  { name: "泽火革", upper: "兑", lower: "离", file: "革.svg" },
  { name: "离为火", upper: "离", lower: "离", file: "离.svg" },
  { name: "雷火丰", upper: "震", lower: "离", file: "丰.svg" },
  { name: "风火家人", upper: "巽", lower: "离", file: "家人.svg" },
  { name: "水火既济", upper: "坎", lower: "离", file: "既济.svg" },
  { name: "山火贲", upper: "艮", lower: "离", file: "贲.svg" },
  { name: "地火明夷", upper: "坤", lower: "离", file: "明夷.svg" },
  
  // 上震下系列
  { name: "天雷无妄", upper: "乾", lower: "震", file: "无妄.svg" },
  { name: "泽雷随", upper: "兑", lower: "震", file: "随.svg" },
  { name: "火雷噬嗑", upper: "离", lower: "震", file: "噬嗑.svg" },
  { name: "震为雷", upper: "震", lower: "震", file: "震.svg" },
  { name: "风雷益", upper: "巽", lower: "震", file: "益.svg" },
  { name: "水雷屯", upper: "坎", lower: "震", file: "屯.svg" },
  { name: "山雷颐", upper: "艮", lower: "震", file: "颐.svg" },
  { name: "地雷复", upper: "坤", lower: "震", file: "复.svg" },
  
  // 上巽下系列
  { name: "天风姤", upper: "乾", lower: "巽", file: "姤.svg" },
  { name: "泽风大过", upper: "兑", lower: "巽", file: "大过.svg" },
  { name: "火风鼎", upper: "离", lower: "巽", file: "鼎.svg" },
  { name: "雷风恒", upper: "震", lower: "巽", file: "恒.svg" },
  { name: "巽为风", upper: "巽", lower: "巽", file: "巽.svg" },
  { name: "水风井", upper: "坎", lower: "巽", file: "井.svg" },
  { name: "山风蛊", upper: "艮", lower: "巽", file: "蛊.svg" },
  { name: "地风升", upper: "坤", lower: "巽", file: "升.svg" },
  
  // 上坎下系列
  { name: "天水讼", upper: "乾", lower: "坎", file: "讼.svg" },
  { name: "泽水困", upper: "兑", lower: "坎", file: "困.svg" },
  { name: "火水未济", upper: "离", lower: "坎", file: "未济.svg" },
  { name: "雷水解", upper: "震", lower: "坎", file: "解.svg" },
  { name: "风水涣", upper: "巽", lower: "坎", file: "涣.svg" },
  { name: "坎为水", upper: "坎", lower: "坎", file: "坎.svg" },
  { name: "山水蒙", upper: "艮", lower: "坎", file: "蒙.svg" },
  { name: "地水师", upper: "坤", lower: "坎", file: "师.svg" },
  
  // 上艮下系列
  { name: "天山遁", upper: "乾", lower: "艮", file: "遁.svg" },
  { name: "泽山咸", upper: "兑", lower: "艮", file: "咸.svg" },
  { name: "火山旅", upper: "离", lower: "艮", file: "旅.svg" },
  { name: "雷山小过", upper: "震", lower: "艮", file: "小过.svg" },
  { name: "风山渐", upper: "巽", lower: "艮", file: "渐.svg" },
  { name: "水山蹇", upper: "坎", lower: "艮", file: "蹇.svg" },
  { name: "艮为山", upper: "艮", lower: "艮", file: "艮.svg" },
  { name: "地山谦", upper: "坤", lower: "艮", file: "谦.svg" },
  
  // 上坤下系列
  { name: "天地否", upper: "乾", lower: "坤", file: "否.svg" },
  { name: "泽地萃", upper: "兑", lower: "坤", file: "萃.svg" },
  { name: "火地晋", upper: "离", lower: "坤", file: "晋.svg" },
  { name: "雷地豫", upper: "震", lower: "坤", file: "豫.svg" },
  { name: "风地观", upper: "巽", lower: "坤", file: "观.svg" },
  { name: "水地比", upper: "坎", lower: "坤", file: "比.svg" },
  { name: "山地剥", upper: "艮", lower: "坤", file: "剥.svg" },
  { name: "坤为地", upper: "坤", lower: "坤", file: "坤.svg" }
];

// 生成单个爻线的SVG
function generateYaoLine(isYang, yPos) {
  if (isYang) {
    // 阳爻：一整条线
    return `<line x1="50" y1="${yPos}" x2="150" y2="${yPos}" stroke="#000" stroke-width="3"/>`;
  } else {
    // 阴爻：两条短线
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
  
  let createdCount = 0;
  let existedCount = 0;
  
  // 为每个卦象生成文件
  hexagrams.forEach(gua => {
    const filePath = path.join(guaDir, gua.file);
    
    // 如果文件不存在，则创建
    if (!fs.existsSync(filePath)) {
      const svgContent = generateGuaSvg(gua.name, gua.upper, gua.lower);
      fs.writeFileSync(filePath, svgContent, 'utf8');
      console.log(`✓ 创建: ${gua.file} (${gua.name})`);
      createdCount++;
    } else {
      console.log(`○ 已存在: ${gua.file} (${gua.name})`);
      existedCount++;
    }
  });
  
  console.log(`\n=== 生成完成 ===`);
  console.log(`新创建: ${createdCount} 个文件`);
  console.log(`已存在: ${existedCount} 个文件`);
  console.log(`总计处理: ${hexagrams.length} 个卦象`);
}

// 运行脚本
createAllGuaFiles();