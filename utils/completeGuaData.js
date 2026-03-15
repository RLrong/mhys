// 完整的卦象数据库
const completeGuaData = {
  // 八卦基本属性
  trigrams: {
    0: { name: "乾", attribute: "天", element: "金", direction: "西北" },
    1: { name: "兑", attribute: "泽", element: "金", direction: "西" },
    2: { name: "离", attribute: "火", element: "火", direction: "南" },
    3: { name: "震", attribute: "雷", element: "木", direction: "东" },
    4: { name: "巽", attribute: "风", element: "木", direction: "东南" },
    5: { name: "坎", attribute: "水", element: "水", direction: "北" },
    6: { name: "艮", attribute: "山", element: "土", direction: "东北" },
    7: { name: "坤", attribute: "地", element: "土", direction: "西南" }
  },
  
  // 六十四卦详细信息
  hexagrams: {
    0: {
      name: "乾为天",
      name_en: "Qian - The Creative",
      symbol: "䷀",
      judgment: "元亨利贞",
      image: "天行健，君子以自强不息",
      lines: [
        "初九：潜龙勿用",
        "九二：见龙在田，利见大人",
        "九三：君子终日乾乾，夕惕若，厉无咎",
        "九四：或跃在渊，无咎",
        "九五：飞龙在天，利见大人",
        "上九：亢龙有悔"
      ]
    },
    1: {
      name: "泽天夬",
      name_en: "Guai - Break-through",
      symbol: "䷪",
      judgment: "扬于王庭，孚号有厉，告自邑，不利即戎，利有攸往",
      image: "泽上于天，夬；君子以施禄及下，居德则忌",
      lines: [
        "初九：壮于前趾，往不胜为吝",
        "九二：惕号，莫夜有戎，勿恤",
        "九三：壮于頄，有凶。君子夬夬独行，遇雨若濡，有愠无咎",
        "九四：臀无肤，其行次且。牵羊悔亡，闻言不信",
        "九五：苋陆夬夬，中行无咎",
        "上六：无号，终有凶"
      ]
    },
    2: {
      name: "火天大有",
      name_en: "Da You - Possession in Great Measure",
      symbol: "䷍",
      judgment: "元亨",
      image: "火在天上，大有；君子以遏恶扬善，顺天休命",
      lines: [
        "初九：无交害，匪咎，艰则无咎",
        "九二：大车以载，有攸往，无咎",
        "九三：公用亨于天子，小人弗克",
        "九四：匪其彭，无咎",
        "六五：厥孚交如，威如；吉",
        "上九：自天佑之，吉无不利"
      ]
    }
    // 可以继续添加其他卦象...
  },
  
  // 根据上下卦获取卦象索引
  getIndex: function(upper, lower) {
    return upper * 8 + lower;
  },
  
  // 获取卦象完整信息
  getHexagramInfo: function(upper, lower) {
    const index = this.getIndex(upper, lower);
    return this.hexagrams[index] || null;
  }
};

module.exports = completeGuaData;