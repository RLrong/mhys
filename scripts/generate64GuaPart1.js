const fs = require('fs');
const path = require('path');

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
  return isYang ? 
    `<line x1="50" y1="${yPos}" x2="150" y2="${yPos}" stroke="#000" stroke-width="3"/>` :
    `<line x1="50" y1="${yPos}" x2="90" y2="${yPos}" stroke="#000" stroke-width="3"/>
<line x1="110" y1="${yPos}" x2="150" y2="${yPos}" stroke="#000" stroke-width="3"/>`;
}

function generateGuaSvg(guaName, upper, lower) {
  let yaoLines = '', yPos = 60;
  for (let i = 0; i < 3; i++) {
    yaoLines += generateYaoLine(trigramSymbols[upper][i] === '—', yPos) + '\n';
    yPos += 40;
  }
  for (let i = 0; i < 3; i++) {
    yaoLines += generateYaoLine(trigramSymbols[lower][i] === '—', yPos) + '\n';
    yPos += 40;
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg width="200" height="300" viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="300" fill="#fff"/>
  <text x="100" y="30" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#000">${guaName}</text>
  ${yaoLines.trim()}
</svg>`;
}

const hexagrams = [
  { name: "乾为天", upper: "乾", lower: "乾", file: "天.svg" },
  { name: "泽天夬", upper: "兑", lower: "乾", file: "夬.svg" },
  { name: "火天大有", upper: "离", lower: "乾", file: "大有.svg" },
  { name: "雷天大壮", upper: "震", lower: "乾", file: "大壮.svg" },
  { name: "风天小畜", upper: "巽", lower: "乾", file: "小畜.svg" },
  { name: "水天需", upper: "坎", lower: "乾", file: "需.svg" },
  { name: "山天大畜", upper: "艮", lower: "乾", file: "大畜.svg" },
  { name: "地天泰", upper: "坤", lower: "乾", file: "泰.svg" },
  { name: "天泽履", upper: "乾", lower: "兑", file: "履.svg" },
  { name: "兑为泽", upper: "兑", lower: "兑", file: "兑.svg" },
  { name: "火泽睽", upper: "离", lower: "兑", file: "睽.svg" },
  { name: "雷泽归妹", upper: "震", lower: "兑", file: "归妹.svg" },
  { name: "风泽中孚", upper: "巽", lower: "兑", file: "中孚.svg" },
  { name: "水泽节", upper: "坎", lower: "兑", file: "节.svg" },
  { name: "山泽损", upper: "艮", lower: "兑", file: "损.svg" },
  { name: "地泽临", upper: "坤", lower: "兑", file: "临.svg" },
  { name: "天火同人", upper: "乾", lower: "离", file: "同人.svg" },
  { name: "泽火革", upper: "兑", lower: "离", file: "革.svg" },
  { name: "离为火", upper: "离", lower: "离", file: "离.svg" },
  { name: "雷火丰", upper: "震", lower: "离", file: "丰.svg" },
  { name: "风火家人", upper: "巽", lower: "离", file: "家人.svg" },
  { name: "水火既济", upper: "坎", lower: "离", file: "既济.svg" },
  { name: "山火贲", upper: "艮", lower: "离", file: "贲.svg" },
  { name: "地火明夷", upper: "坤", lower: "离", file: "明夷.svg" },
  { name: "天雷无妄", upper: "乾", lower: "震", file: "无妄.svg" },
  { name: "泽雷随", upper: "兑", lower: "震", file: "随.svg" },
  { name: "火雷噬嗑", upper: "离", lower: "震", file: "噬嗑.svg" },
  { name: "震为雷", upper: "震", lower: "震", file: "震.svg" },
  { name: "风雷益", upper: "巽", lower: "震", file: "益.svg" },
  { name: "水雷屯", upper: "坎", lower: "震", file: "屯.svg" },
  { name: "山雷颐", upper: "艮", lower: "震", file: "颐.svg" },
  { name: "地雷复", upper: "坤", lower: "震", file: "复.svg" }
];

const guaDir = path.join(__dirname, '../images/gua');
if (!fs.existsSync(guaDir)) fs.mkdirSync(guaDir, { recursive: true });

hexagrams.forEach(gua => {
  const svg = generateGuaSvg(gua.name, gua.upper, gua.lower);
  fs.writeFileSync(path.join(guaDir, gua.file), svg, 'utf8');
  console.log(`✓ ${gua.file}`);
});

console.log('前32卦生成完成！');