/**
 * URL Slug 生成工具
 * 支持中文转拼音
 */

// 简单的中文转拼音映射（常用字）
const pinyinMap = {
  '的': 'de', '一': 'yi', '是': 'shi', '不': 'bu', '了': 'le', '在': 'zai', '人': 'ren',
  '有': 'you', '我': 'wo', '他': 'ta', '这': 'zhe', '个': 'ge', '们': 'men', '中': 'zhong',
  '来': 'lai', '上': 'shang', '大': 'da', '为': 'wei', '和': 'he', '国': 'guo', '地': 'di',
  '到': 'dao', '以': 'yi', '说': 'shuo', '时': 'shi', '要': 'yao', '就': 'jiu', '出': 'chu',
  '会': 'hui', '可': 'ke', '也': 'ye', '你': 'ni', '对': 'dui', '生': 'sheng', '能': 'neng',
  '而': 'er', '子': 'zi', '那': 'na', '得': 'de', '于': 'yu', '着': 'zhe', '下': 'xia',
  '自': 'zi', '之': 'zhi', '年': 'nian', '过': 'guo', '发': 'fa', '后': 'hou', '作': 'zuo',
  '里': 'li', '用': 'yong', '道': 'dao', '行': 'xing', '所': 'suo', '然': 'ran', '家': 'jia',
  '种': 'zhong', '事': 'shi', '成': 'cheng', '方': 'fang', '多': 'duo', '经': 'jing', '么': 'me',
  '去': 'qu', '法': 'fa', '学': 'xue', '如': 'ru', '都': 'dou', '同': 'tong', '现': 'xian',
  '当': 'dang', '没': 'mei', '动': 'dong', '面': 'mian', '起': 'qi', '看': 'kan', '定': 'ding',
  '天': 'tian', '分': 'fen', '还': 'hai', '进': 'jin', '好': 'hao', '小': 'xiao', '部': 'bu',
  '其': 'qi', '些': 'xie', '主': 'zhu', '样': 'yang', '理': 'li', '心': 'xin', '她': 'ta',
  '本': 'ben', '前': 'qian', '开': 'kai', '但': 'dan', '因': 'yin', '只': 'zhi', '从': 'cong',
  '想': 'xiang', '实': 'shi', '日': 'ri', '军': 'jun', '者': 'zhe', '意': 'yi', '无': 'wu',
  '力': 'li', '它': 'ta', '与': 'yu', '长': 'chang', '把': 'ba', '机': 'ji', '十': 'shi',
  '民': 'min', '第': 'di', '公': 'gong', '此': 'ci', '已': 'yi', '工': 'gong', '使': 'shi',
  '情': 'qing', '感': 'gan', '最': 'zui', '明': 'ming', '新': 'xin', '文': 'wen', '化': 'hua',
  '技': 'ji', '术': 'shu', '博': 'bo', '客': 'ke', '网': 'wang', '站': 'zhan', '页': 'ye',
  '码': 'ma', '程': 'cheng', '序': 'xu', '数': 'shu', '据': 'ju', '库': 'ku', '接': 'jie',
  '口': 'kou', '服': 'fu', '务': 'wu', '器': 'qi', '端': 'duan', '前': 'qian', '后': 'hou',
  '端': 'duan', '框': 'kuang', '架': 'jia', '组': 'zu', '件': 'jian', '模': 'mo', '块': 'kuai',
  '函': 'han', '数': 'shu', '变': 'bian', '量': 'liang', '类': 'lei', '型': 'xing', '对': 'dui',
  '象': 'xiang', '数': 'shu', '组': 'zu', '字': 'zi', '符': 'fu', '串': 'chuan', '布': 'bu',
  '尔': 'er', '值': 'zhi', '返': 'fan', '回': 'hui', '循': 'xun', '环': 'huan', '条': 'tiao',
  '件': 'jian', '判': 'pan', '断': 'duan', '异': 'yi', '常': 'chang', '处': 'chu', '错': 'cuo',
  '误': 'wu', '调': 'diao', '试': 'shi', '测': 'ce', '优': 'you', '安': 'an', '全': 'quan',
  '加': 'jia', '密': 'mi', '解': 'jie', '认': 'ren', '证': 'zheng', '授': 'shou', '权': 'quan',
  '登': 'deng', '录': 'lu', '注': 'zhu', '册': 'ce', '用': 'yong', '户': 'hu', '管': 'guan',
  '理': 'li', '员': 'yuan', '配': 'pei', '置': 'zhi', '设': 'she', '环': 'huan', '境': 'jing',
  '部': 'bu', '署': 'shu', '构': 'gou', '建': 'jian', '打': 'da', '包': 'bao', '发': 'fa',
  '布': 'bu', '版': 'ban', '控': 'kong', '制': 'zhi', '分': 'fen', '支': 'zhi', '合': 'he',
  '并': 'bing', '冲': 'chong', '突': 'tu', '拉': 'la', '取': 'qu', '推': 'tui', '送': 'song',
  '克': 'ke', '隆': 'long', '初': 'chu', '始': 'shi', '提': 'ti', '交': 'jiao', '远': 'yuan',
  '程': 'cheng', '仓': 'cang', '存': 'cun', '储': 'chu', '缓': 'huan', '存': 'cun', '内': 'nei',
  '存': 'cun', '硬': 'ying', '盘': 'pan', '网': 'wang', '络': 'luo', '请': 'qing', '求': 'qiu',
  '响': 'xiang', '应': 'ying', '状': 'zhuang', '态': 'tai', '头': 'tou', '体': 'ti', '参': 'can',
  '表': 'biao', '单': 'dan', '提': 'ti', '交': 'jiao', '验': 'yan', '格': 'ge', '式': 'shi',
  '图': 'tu', '片': 'pian', '视': 'shi', '频': 'pin', '音': 'yin', '件': 'jian', '上': 'shang',
  '传': 'chuan', '载': 'zai', '删': 'shan', '除': 'chu', '改': 'gai', '查': 'cha', '增': 'zeng',
  '减': 'jian', '排': 'pai', '搜': 'sou', '索': 'suo', '过': 'guo', '滤': 'lv', '分': 'fen',
  '智': 'zhi', '工': 'gong', '流': 'liu', '自': 'zi', '定': 'ding', '义': 'yi', '重': 'zhong',
  '载': 'zai', '复': 'fu', '写': 'xie', '继': 'ji', '承': 'cheng', '封': 'feng', '装': 'zhuang',
  '抽': 'chou', '象': 'xiang', '多': 'duo', '态': 'tai', '单': 'dan', '例': 'li', '观': 'guan',
  '察': 'cha', '代': 'dai', '工': 'gong', '厂': 'chang', '适': 'shi', '配': 'pei', '策': 'ce',
  '略': 'lve', '责': 'ze', '任': 'ren', '链': 'lian', '迭': 'die', '遍': 'bian', '历': 'li',
  '访': 'fang', '问': 'wen', '命': 'ming', '令': 'ling', '备': 'bei', '忘': 'wang', '原': 'yuan',
  '享': 'xiang', '元': 'yuan', '桥': 'qiao', '接': 'jie', '外': 'wai', '观': 'guan', '组': 'zu',
  '介': 'jie', '绍': 'shao', '教': 'jiao', '入': 'ru', '门': 'men', '基': 'ji', '础': 'chu',
  '高': 'gao', '级': 'ji', '实': 'shi', '战': 'zhan', '案': 'an', '源': 'yuan', '析': 'xi',
  '总': 'zong', '结': 'jie', '思': 'si', '考': 'kao', '探': 'tan', '讨': 'tao', '研': 'yan',
  '究': 'jiu', '报': 'bao', '告': 'gao', '评': 'ping', '比': 'bi', '较': 'jiao', '选': 'xuan',
  '择': 'ze', '推': 'tui', '荐': 'jian', '指': 'zhi', '南': 'nan', '手': 'shou', '册': 'ce',
  '规': 'gui', '范': 'fan', '标': 'biao', '准': 'zhun', '最': 'zui', '佳': 'jia', '践': 'jian',
  '调': 'tiao', '试': 'shi', '修': 'xiu', '复': 'fu', '监': 'jian', '控': 'kong', '警': 'jing',
  '日': 'ri', '志': 'zhi', '跟': 'gen', '踪': 'zong', '分': 'fen', '析': 'xi', '统': 'tong',
  '计': 'ji', '报': 'bao', '表': 'biao', '仪': 'yi', '盘': 'pan', '可': 'ke', '视': 'shi'
};

/**
 * 将中文转换为拼音
 */
function chineseToPinyin(str) {
  return str.split('').map(char => pinyinMap[char] || char).join('');
}

/**
 * 生成 URL 友好的 slug
 * @param {string} text - 原始文本
 * @param {Object} options - 配置选项
 * @returns {string} slug
 */
export function slugify(text, options = {}) {
  const {
    lowercase = true,
    separator = '-',
    maxLength = 100
  } = options;

  if (!text) return '';

  let slug = text;

  // 先处理中文
  slug = chineseToPinyin(slug);

  // 转小写
  if (lowercase) {
    slug = slug.toLowerCase();
  }

  // 移除特殊字符，保留字母数字和空格
  slug = slug
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, separator)
    .replace(new RegExp(`${separator}+`, 'g'), separator)
    .replace(new RegExp(`^${separator}|${separator}$`, 'g'), '');

  // 截断长度
  if (slug.length > maxLength) {
    slug = slug.substring(0, maxLength).replace(new RegExp(`${separator}$`), '');
  }

  return slug;
}

/**
 * 生成唯一 slug（检查现有文件）
 */
export async function generateUniqueSlug(text, existingSlugs = []) {
  let baseSlug = slugify(text);
  let slug = baseSlug;
  let counter = 1;

  while (existingSlugs.includes(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}

export default slugify;

