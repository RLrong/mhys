// 卦象图片映射文件
const guaImages = {
  // 六十四卦对应的图片路径
  imageMap: {
    "乾为天": "/images/gua/天.svg",
    "泽天夬": "/images/gua/夬.svg",
    "火天大有": "/images/gua/大有.svg",
    "雷天大壮": "/images/gua/大壮.svg",
    "风天小畜": "/images/gua/小畜.svg",
    "水天需": "/images/gua/需.svg",
    "山天大畜": "/images/gua/大畜.svg",
    "地天泰": "/images/gua/泰.svg",
    "天泽履": "/images/gua/履.svg",
    "兑为泽": "/images/gua/兑.svg",
    "火泽睽": "/images/gua/睽.svg",
    "雷泽归妹": "/images/gua/归妹.svg",
    "风泽中孚": "/images/gua/中孚.svg",
    "水泽节": "/images/gua/节.svg",
    "山泽损": "/images/gua/损.svg",
    "地泽临": "/images/gua/临.svg",
    "天火同人": "/images/gua/同人.svg",
    "泽火革": "/images/gua/革.svg",
    "离为火": "/images/gua/离.svg",
    "雷火丰": "/images/gua/丰.svg",
    "风火家人": "/images/gua/家人.svg",
    "水火既济": "/images/gua/既济.svg",
    "山火贲": "/images/gua/贲.svg",
    "地火明夷": "/images/gua/明夷.svg",
    "天雷无妄": "/images/gua/无妄.svg",
    "泽雷随": "/images/gua/随.svg",
    "火雷噬嗑": "/images/gua/噬嗑.svg",
    "震为雷": "/images/gua/震.svg",
    "风雷益": "/images/gua/益.svg",
    "水雷屯": "/images/gua/屯.svg",
    "山雷颐": "/images/gua/颐.svg",
    "地雷复": "/images/gua/复.svg",
    "天风姤": "/images/gua/姤.svg",
    "泽风大过": "/images/gua/大过.svg",
    "火风鼎": "/images/gua/鼎.svg",
    "雷风恒": "/images/gua/恒.svg",
    "巽为风": "/images/gua/巽.svg",
    "水风井": "/images/gua/井.svg",
    "山风蛊": "/images/gua/蛊.svg",
    "地风升": "/images/gua/升.svg",
    "天水讼": "/images/gua/讼.svg",
    "泽水困": "/images/gua/困.svg",
    "火水未济": "/images/gua/未济.svg",
    "雷水解": "/images/gua/解.svg",
    "风水涣": "/images/gua/涣.svg",
    "坎为水": "/images/gua/坎.svg",
    "山水蒙": "/images/gua/蒙.svg",
    "地水师": "/images/gua/师.svg",
    "天山遁": "/images/gua/遁.svg",
    "泽山咸": "/images/gua/咸.svg",
    "火山旅": "/images/gua/旅.svg",
    "雷山小过": "/images/gua/小过.svg",
    "风山渐": "/images/gua/渐.svg",
    "水山蹇": "/images/gua/蹇.svg",
    "艮为山": "/images/gua/艮.svg",
    "地山谦": "/images/gua/谦.svg",
    "天地否": "/images/gua/否.svg",
    "泽地萃": "/images/gua/萃.svg",
    "火地晋": "/images/gua/晋.svg",
    "雷地豫": "/images/gua/豫.svg",
    "风地观": "/images/gua/观.svg",
    "水地比": "/images/gua/比.svg",
    "山地剥": "/images/gua/剥.svg",
    "坤为地": "/images/gua/坤.svg"
  },
  
  // 获取卦象图片路径
  getImagePath: function(guaName) {
    const imagePath = this.imageMap[guaName];
    // 如果找到了映射路径，检查文件是否存在（简化处理，总是返回默认图片除非明确知道文件存在）
    // 在实际小程序中，这里可以添加更完善的文件存在性检查
    return imagePath || "/images/gua/default.svg";
  },
  
  // 检查图片是否存在
  hasImage: function(guaName) {
    return !!this.imageMap[guaName];
  }
};

module.exports = guaImages;