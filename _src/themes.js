/* ============================================================
   德罗心品牌色系 v1.0 · 四套官方配色配方（Four Recipes）
   主题切换只改界面基底 / 主操作 / 品牌氛围，红=红线、绿=通过、蜂蜜=等待的语义不变
   ============================================================ */
const THEMES = (function(){
  const sky = {
    id: 'sky', name: '晴空日常', en: 'EVERYDAY BLUE-WHITE', usage: '默认界面',
    desc: '白做底、晴空蓝只负责行动。适合产品界面、汇报与默认状态。',
    swatches: ['#FFFFFF', '#E8F2FB', '#C5DEF9', '#2A6C9F', '#122130'],
    css: {
      '--w':'#FFFFFF', '--mist':'#F4F8FD', '--soft':'#E8F2FB', '--soft2':'#F3F8FD',
      '--line':'#D9E6F2', '--line2':'#BBD7EF', '--line-soft':'#EAF2FA',
      '--sky':'#8AB7E3', '--blue':'#2A6C9F', '--blue-deep':'#1E5580', '--blue-ink':'#143E5F',
      '--ink':'#122130', '--ink2':'#1B2430', '--mid':'#414C59', '--sub':'#5F6C7A', '--faint':'#8697A9',
      '--surface':'#FFFFFF', '--surface-rgb':'255,255,255', '--surface-alt':'#F9FCFF', '--on-primary':'#FCF6E6', '--gold':'#C9A15A',
      '--berry':'#C22F3D', '--berry-deep':'#9E202C', '--berry-soft':'#FBEAE9',
      '--leaf':'#38745A', '--leaf-deep':'#2A5B46', '--leaf-soft':'#E3F0E9',
      '--honey':'#A8771B', '--honey-deep':'#7A560F', '--honey-soft':'#F8EFD8',
      '--sky-a':'#E9F4FF', '--sky-b':'#DCECFB', '--sky-c':'#CFE4F8', '--sky-d':'#E3F0FC', '--sky-e':'#F7FBFF',
      '--sky-glow':'rgba(120,174,232,.44)', '--sky-glow-end':'rgba(138,183,227,0)',
      '--cloud-core':'rgba(255,255,255,.96)', '--cloud-mid':'rgba(255,255,255,.42)',
      '--beam-core':'rgba(255,255,255,.56)', '--beam-mid':'rgba(255,255,255,.20)',
      '--hero-dot':'rgba(42,108,159,.11)', '--card-glow':'rgba(138,183,227,.16)',
      '--hero-txt-shadow':'0 2px 22px rgba(255,255,255,.9)',
      '--hero-label-bg':'rgba(255,255,255,.34)', '--hero-label-line':'rgba(42,108,159,.16)',
      '--hero-label-shadow':'0 1px 10px rgba(255,255,255,1),0 0 18px rgba(255,255,255,.9)'
    },
    nodeStatusHex: {
      '待认领': { c: 0x2A6C9F, hex: '#2A6C9F', label: '待认领' },
      '待分流': { c: 0x3E82BF, hex: '#3E82BF', label: '评估中' },
      '待研发评估': { c: 0x3E82BF, hex: '#3E82BF', label: '评估中' },
      '待策划': { c: 0x143E5F, hex: '#143E5F', label: '待出方案' },
      '已立项': { c: 0x143E5F, hex: '#143E5F', label: '已立项' },
      '观察中': { c: 0x6FA3D6, hex: '#6FA3D6', label: '观察中' },
      '线下处理': { c: 0x6FA3D6, hex: '#6FA3D6', label: '线下处理' },
      '已搁置': { c: 0x8AB7E3, hex: '#8AB7E3', label: '已搁置' }
    },
    scene: {
      deep: [0.075, 0.235, 0.470], mid: [0.200, 0.480, 0.780], ice: [0.620, 0.810, 0.970],
      caust: [0.30, 0.52, 0.74], band: [0.44, 0.66, 0.88], fres: [0.50, 0.74, 1.0],
      glass: 0xD6ECFF, rim: [0.62, 0.84, 1.0], halo: 0xD6E9FF,
      orbit: 0xBFDDF8, orbitPulse: 0xFFFFFF, sparkle: 0xEAF5FF, dust: 0xC9E3FF,
      ambient: 0xE8F3FF, key: 0xFFFFFF, rimLight: 0x8AB7E3,
      deepGlow: [[0, 'rgba(14,58,104,.72)'], [0.38, 'rgba(24,82,142,.42)'], [0.72, 'rgba(40,110,178,.12)'], [1, 'rgba(40,110,178,0)']],
      logoGlow: 0xDCEFFF, platShadow: [[0, 'rgba(30,85,128,.34)'], [0.48, 'rgba(42,108,159,.14)'], [1, 'rgba(42,108,159,0)']],
      platDisc: [[0, 'rgba(235,246,255,.95)'], [0.34, 'rgba(146,196,248,.58)'], [0.68, 'rgba(92,150,220,.18)'], [1, 'rgba(80,140,220,0)']],
      platRings: [0xEAF5FF, 0xBFDDF8, 0xA5CCF0], gold: 0xEAC786
    }
  };

  const berry = {
    id: 'berry', name: '草莓季', en: 'SEASONAL BERRY', usage: '季节限定',
    desc: '奶油白托底、草莓粉铺光，草莓红只留给价格与行动。',
    swatches: ['#FCF6E6', '#FCE0E4', '#F8C2CC', '#C22F3D', '#38745A'],
    css: {
      '--w':'#FCF6E6', '--mist':'#FDFAF3', '--soft':'#FCE0E4', '--soft2':'#FEF8F9',
      '--line':'#EEDCD0', '--line2':'#F2A5B2', '--line-soft':'#F8EFD8',
      '--sky':'#F8C2CC', '--blue':'#C22F3D', '--blue-deep':'#9E202C', '--blue-ink':'#7F3745',
      '--ink':'#122130', '--ink2':'#2A2024', '--mid':'#5A4B50', '--sub':'#7A6A6E', '--faint':'#A08E92',
      '--surface':'#FFFDF8', '--surface-rgb':'255,253,248', '--surface-alt':'#FDF0F2', '--on-primary':'#FFFFFF', '--gold':'#A8771B',
      '--berry':'#9E202C', '--berry-deep':'#771821', '--berry-soft':'#FBEAE9',
      '--leaf':'#38745A', '--leaf-deep':'#2A5B46', '--leaf-soft':'#E3F0E9',
      '--honey':'#A8771B', '--honey-deep':'#7A560F', '--honey-soft':'#F8EFD8',
      '--sky-a':'#FCF6E6', '--sky-b':'#FDF0F2', '--sky-c':'#FCE0E4', '--sky-d':'#FDF6EC', '--sky-e':'#FCF6E6',
      '--sky-glow':'rgba(248,194,204,.46)', '--sky-glow-end':'rgba(248,194,204,0)',
      '--cloud-core':'rgba(255,251,247,.96)', '--cloud-mid':'rgba(255,245,246,.42)',
      '--beam-core':'rgba(255,248,248,.60)', '--beam-mid':'rgba(253,240,242,.20)',
      '--hero-dot':'rgba(194,47,61,.10)', '--card-glow':'rgba(248,194,204,.28)',
      '--hero-txt-shadow':'0 2px 22px rgba(255,251,247,.9)',
      '--hero-label-bg':'rgba(255,253,248,.36)', '--hero-label-line':'rgba(194,47,61,.16)',
      '--hero-label-shadow':'0 1px 10px rgba(255,253,248,1),0 0 18px rgba(255,251,247,.9)'
    },
    nodeStatusHex: {
      '待认领': { c: 0xCD6579, hex: '#CD6579', label: '待认领' },
      '待分流': { c: 0xE48696, hex: '#E48696', label: '评估中' },
      '待研发评估': { c: 0xE48696, hex: '#E48696', label: '评估中' },
      '待策划': { c: 0x9E202C, hex: '#9E202C', label: '待出方案' },
      '已立项': { c: 0x9E202C, hex: '#9E202C', label: '已立项' },
      '观察中': { c: 0xF2A5B2, hex: '#F2A5B2', label: '观察中' },
      '线下处理': { c: 0xF2A5B2, hex: '#F2A5B2', label: '线下处理' },
      '已搁置': { c: 0xE8DFCC, hex: '#E8DFCC', label: '已搁置' }
    },
    scene: {
      deep: [0.42, 0.10, 0.16], mid: [0.76, 0.39, 0.47], ice: [0.99, 0.88, 0.90],
      caust: [0.94, 0.62, 0.70], band: [0.98, 0.80, 0.84], fres: [1.0, 0.88, 0.90],
      glass: 0xFFEFF2, rim: [1.0, 0.88, 0.90], halo: 0xF8C2CC,
      orbit: 0xF2A5B2, orbitPulse: 0xFCF6E6, sparkle: 0xFCF6E6, dust: 0xF8C2CC,
      ambient: 0xFFF5F6, key: 0xFFFFFF, rimLight: 0xF8C2CC,
      deepGlow: [[0, 'rgba(126,26,42,.68)'], [0.38, 'rgba(168,71,90,.38)'], [0.72, 'rgba(242,165,178,.12)'], [1, 'rgba(242,165,178,0)']],
      logoGlow: 0xFCE0E4, platShadow: [[0, 'rgba(158,32,44,.30)'], [0.48, 'rgba(205,101,121,.13)'], [1, 'rgba(205,101,121,0)']],
      platDisc: [[0, 'rgba(255,250,235,.95)'], [0.34, 'rgba(248,194,204,.56)'], [0.68, 'rgba(205,101,121,.16)'], [1, 'rgba(205,101,121,0)']],
      platRings: [0xFFF9F5, 0xF8C2CC, 0xF2A5B2], gold: 0xEAC786
    }
  };

  const tea = {
    id: 'tea', name: '喫茶店', en: 'TEA HOUSE', usage: '礼赠 · 门店',
    desc: '深叶绿造安静，奶油白与蜂蜜给温度。适合节日礼赠与下午茶场景。',
    swatches: ['#2A5B46', '#38745A', '#599479', '#FCF6E6', '#F8EFD8'],
    css: {
      '--w':'#FCF6E6', '--mist':'#F3F9F6', '--soft':'#E3F0E9', '--soft2':'#FCF9F0',
      '--line':'#D6E3D7', '--line2':'#A6CFBB', '--line-soft':'#E8EFE6',
      '--sky':'#7FB39A', '--blue':'#2A5B46', '--blue-deep':'#1F4233', '--blue-ink':'#152C22',
      '--ink':'#122130', '--ink2':'#1B2822', '--mid':'#414C45', '--sub':'#5F6C64', '--faint':'#86978D',
      '--surface':'#FDFAF3', '--surface-rgb':'253,250,243', '--surface-alt':'#F3F9F6', '--on-primary':'#FCF6E6', '--gold':'#A8771B',
      '--berry':'#C22F3D', '--berry-deep':'#9E202C', '--berry-soft':'#FBEAE9',
      '--leaf':'#38745A', '--leaf-deep':'#2A5B46', '--leaf-soft':'#E3F0E9',
      '--honey':'#A8771B', '--honey-deep':'#7A560F', '--honey-soft':'#F8EFD8',
      '--sky-a':'#FCF6E6', '--sky-b':'#F3F9F6', '--sky-c':'#E3F0E9', '--sky-d':'#F8EFD8', '--sky-e':'#FCF6E6',
      '--sky-glow':'rgba(127,179,154,.38)', '--sky-glow-end':'rgba(166,207,187,0)',
      '--cloud-core':'rgba(255,253,246,.96)', '--cloud-mid':'rgba(248,239,216,.42)',
      '--beam-core':'rgba(255,252,244,.58)', '--beam-mid':'rgba(243,249,246,.20)',
      '--hero-dot':'rgba(42,91,70,.11)', '--card-glow':'rgba(166,207,187,.26)',
      '--hero-txt-shadow':'0 2px 22px rgba(255,253,246,.9)',
      '--hero-label-bg':'rgba(253,250,243,.36)', '--hero-label-line':'rgba(42,91,70,.16)',
      '--hero-label-shadow':'0 1px 10px rgba(255,253,246,1),0 0 18px rgba(255,253,246,.9)'
    },
    nodeStatusHex: {
      '待认领': { c: 0x599479, hex: '#599479', label: '待认领' },
      '待分流': { c: 0x7FB39A, hex: '#7FB39A', label: '评估中' },
      '待研发评估': { c: 0x7FB39A, hex: '#7FB39A', label: '评估中' },
      '待策划': { c: 0x2A5B46, hex: '#2A5B46', label: '待出方案' },
      '已立项': { c: 0x2A5B46, hex: '#2A5B46', label: '已立项' },
      '观察中': { c: 0xA6CFBB, hex: '#A6CFBB', label: '观察中' },
      '线下处理': { c: 0xA6CFBB, hex: '#A6CFBB', label: '线下处理' },
      '已搁置': { c: 0xE8DFCC, hex: '#E8DFCC', label: '已搁置' }
    },
    scene: {
      deep: [0.08, 0.26, 0.20], mid: [0.22, 0.46, 0.36], ice: [0.78, 0.90, 0.83],
      caust: [0.40, 0.68, 0.54], band: [0.62, 0.84, 0.72], fres: [0.72, 0.92, 0.82],
      glass: 0xEAF6EE, rim: [0.84, 0.96, 0.88], halo: 0xA6CFBB,
      orbit: 0x7FB39A, orbitPulse: 0xFCF6E6, sparkle: 0xF8EFD8, dust: 0xA6CFBB,
      ambient: 0xF3F9F6, key: 0xFFFFFF, rimLight: 0xA6CFBB,
      deepGlow: [[0, 'rgba(21,66,51,.68)'], [0.38, 'rgba(42,91,70,.38)'], [0.72, 'rgba(127,179,154,.12)'], [1, 'rgba(127,179,154,0)']],
      logoGlow: 0xE3F0E9, platShadow: [[0, 'rgba(31,66,51,.30)'], [0.48, 'rgba(56,116,90,.13)'], [1, 'rgba(56,116,90,0)']],
      platDisc: [[0, 'rgba(255,250,235,.95)'], [0.34, 'rgba(166,207,187,.54)'], [0.68, 'rgba(89,148,121,.16)'], [1, 'rgba(89,148,121,0)']],
      platRings: [0xF8EFD8, 0xA6CFBB, 0x7FB39A], gold: 0xEAC786
    }
  };

  const night = {
    id: 'night', name: '夜色数据屏', en: 'NIGHT COMMAND', usage: '大屏 · 数据',
    desc: '把晴空蓝压进夜里：深蓝做底、晴空蓝发光。适合深色概览与指挥大屏。',
    swatches: ['#071A2B', '#0F2F4D', '#1E5580', '#8AB7E3', '#FCF6E6'],
    css: {
      '--w':'#071A2B', '--mist':'#0F2F4D', '--soft':'#143E5F', '--soft2':'#0C2A42',
      '--line':'#1E5580', '--line2':'#4682BA', '--line-soft':'#143E5F',
      '--sky':'#8AB7E3', '--blue':'#8AB7E3', '--blue-deep':'#C5DEF9', '--blue-ink':'#E2F0FE',
      '--ink':'#FCF6E6', '--ink2':'#E2F0FE', '--mid':'#C5DEF9', '--sub':'#8AB7E3', '--faint':'#609AD0',
      '--surface':'#0F2F4D', '--surface-rgb':'15,47,77', '--surface-alt':'#143E5F', '--on-primary':'#122130', '--gold':'#EAC786',
      '--berry':'#F18584', '--berry-deep':'#FCD5D3', '--berry-soft':'#3B1B24',
      '--leaf':'#7FB39A', '--leaf-deep':'#CBE4D7', '--leaf-soft':'#17382C',
      '--honey':'#EAC786', '--honey-deep':'#F4E1B6', '--honey-soft':'#3A2E14',
      '--sky-a':'#071A2B', '--sky-b':'#0A2238', '--sky-c':'#0F2F4D', '--sky-d':'#0B243B', '--sky-e':'#071A2B',
      '--sky-glow':'rgba(70,130,186,.34)', '--sky-glow-end':'rgba(7,26,43,0)',
      '--cloud-core':'rgba(30,85,128,.34)', '--cloud-mid':'rgba(20,62,95,.14)',
      '--beam-core':'rgba(138,183,227,.16)', '--beam-mid':'rgba(70,130,186,.06)',
      '--hero-dot':'rgba(138,183,227,.16)', '--card-glow':'rgba(138,183,227,.12)',
      '--hero-txt-shadow':'0 2px 18px rgba(7,26,43,.92)',
      '--hero-label-bg':'rgba(15,47,77,.66)', '--hero-label-line':'rgba(138,183,227,.32)',
      '--hero-label-shadow':'none'
    },
    nodeStatusHex: {
      '待认领': { c: 0x609AD0, hex: '#609AD0', label: '待认领' },
      '待分流': { c: 0x8AB7E3, hex: '#8AB7E3', label: '评估中' },
      '待研发评估': { c: 0x8AB7E3, hex: '#8AB7E3', label: '评估中' },
      '待策划': { c: 0xC5DEF9, hex: '#C5DEF9', label: '待出方案' },
      '已立项': { c: 0xC5DEF9, hex: '#C5DEF9', label: '已立项' },
      '观察中': { c: 0x4682BA, hex: '#4682BA', label: '观察中' },
      '线下处理': { c: 0x4682BA, hex: '#4682BA', label: '线下处理' },
      '已搁置': { c: 0x2A6C9F, hex: '#2A6C9F', label: '已搁置' }
    },
    scene: {
      deep: [0.02, 0.09, 0.18], mid: [0.08, 0.22, 0.42], ice: [0.42, 0.68, 0.92],
      caust: [0.20, 0.44, 0.70], band: [0.36, 0.62, 0.88], fres: [0.54, 0.72, 1.0],
      glass: 0xA8D0F5, rim: [0.70, 0.86, 1.0], halo: 0x4682BA,
      orbit: 0x8AB7E3, orbitPulse: 0xFCF6E6, sparkle: 0xFCF6E6, dust: 0x8AB7E3,
      ambient: 0x4682BA, key: 0xFCF6E6, rimLight: 0x8AB7E3,
      deepGlow: [[0, 'rgba(7,26,43,.82)'], [0.38, 'rgba(20,62,95,.46)'], [0.72, 'rgba(70,130,186,.14)'], [1, 'rgba(70,130,186,0)']],
      logoGlow: 0xC5DEF9, platShadow: [[0, 'rgba(7,26,43,.60)'], [0.48, 'rgba(30,85,128,.22)'], [1, 'rgba(30,85,128,0)']],
      platDisc: [[0, 'rgba(138,183,227,.72)'], [0.34, 'rgba(70,130,186,.42)'], [0.68, 'rgba(30,85,128,.14)'], [1, 'rgba(30,85,128,0)']],
      platRings: [0xC5DEF9, 0x8AB7E3, 0x4682BA], gold: 0xF4E1B6
    }
  };

  const ALL_KEYS = Array.from(new Set([sky, berry, tea, night].reduce((a, t) => a.concat(Object.keys(t.css)), [])));
  return { sky, berry, tea, night, order: ['sky', 'berry', 'tea', 'night'], allKeys: ALL_KEYS, get(id){ return this[id] || this.sky; } };
})();
let HOME_THEME = 'sky';
function applyTheme(id, persist){
  const t = THEMES.get(id);
  HOME_THEME = t.id;
  if (typeof document !== 'undefined'){
    document.documentElement.dataset.theme = t.id;
    const st = document.documentElement.style;
    // 先清掉其他配方可能留下的内联变量，避免深色阴影/底色残留到浅色主题
    THEMES.allKeys.forEach(k => st.removeProperty(k));
    Object.keys(t.css).forEach(k => st.setProperty(k, t.css[k]));
  }
  if (typeof HOME_NODE_STATUS !== 'undefined') HOME_NODE_STATUS = t.nodeStatusHex;
  if (typeof setHomeNodeStatus === 'function') setHomeNodeStatus(t.nodeStatusHex);
  try { if (persist !== false) localStorage.setItem('delorsim-theme', t.id); } catch (e){}
  return t;
}
