import type { ChoiceConfig } from '../activities/ChoiceGame';
import type { FestivalGuideId } from './assets';
import type { Line, LocalizedText } from './types';

/**
 * The six scene pictures behind each festival film (Firefly, same art style as the films).
 * Used by the film quiz and the scene puzzles. Each scene has one 「搵一搵」 object:
 * spots are [x%, y%, radius% of width] on the picture.
 */
export type Spot = [number, number, number];

export type Scene = {
  img: string;
  label: LocalizedText;
  /** Asked after the puzzle: 「…喺邊度呀？撳一下啦！」 */
  findLine: string;
  /** Said when found — the little cultural fact. */
  factLine: string;
  spots: Spot[];
};

export type SceneThemeId = 'midautumn' | 'dragonboat' | 'newyear' | 'yumcha';

const img = (theme: SceneThemeId, n: number) =>
  `${import.meta.env.BASE_URL}assets/scenes/${theme}/scene${n}.webp`;

type Raw = [yue: string, pu: string, spots: Spot[], find: [string, string], fact: [string, string]];

const RAW: Record<SceneThemeId, { prefix: string; scenes: Raw[] }> = {
  midautumn: {
    prefix: 'ma',
    scenes: [
      ['中秋月亮', '中秋月亮', [[71, 15, 10]], ['圓圓嘅月亮喺邊度呀？撳一下啦！', '圆圆的月亮在哪里呀？点一下吧！'], ['中秋節嘅月亮最圓最光！', '中秋节的月亮最圆最亮！']],
      ['食月餅', '吃月饼', [[52, 76, 8]], ['茶壺喺邊度呀？撳一下啦！', '茶壶在哪里呀？点一下吧！'], ['一家人一齊飲茶食月餅。', '一家人一起喝茶吃月饼。']],
      ['提燈籠', '提灯笼', [[75, 73, 9], [25, 72, 7]], ['燈籠喺邊度呀？撳一下啦！', '灯笼在哪里呀？点一下吧！'], ['中秋節，小朋友提燈籠。', '中秋节，小朋友提灯笼。']],
      ['食柚子', '吃柚子', [[61, 73, 8]], ['柚子喺邊度呀？撳一下啦！', '柚子在哪里呀？点一下吧！'], ['柚子甜甜，中秋節食。', '柚子甜甜，中秋节吃。']],
      ['嫦娥同玉兔', '嫦娥和玉兔', [[70, 16, 9]], ['嫦娥姐姐喺邊度呀？撳一下啦！', '嫦娥姐姐在哪里呀？点一下吧！'], ['傳說嫦娥同玉兔住喺月亮。', '传说嫦娥和玉兔住在月亮上。']],
      ['一家團圓', '一家团圆', [[56, 83, 7], [64, 81, 6]], ['月餅喺邊度呀？撳一下啦！', '月饼在哪里呀？点一下吧！'], ['月餅圓圓，代表團圓。', '月饼圆圆，代表团圆。']],
    ],
  },
  dragonboat: {
    prefix: 'db',
    scenes: [
      ['打鼓', '打鼓', [[53, 82, 9]], ['大鼓喺邊度呀？撳一下啦！', '大鼓在哪里呀？点一下吧！'], ['咚咚咚！打鼓幫龍舟加油！', '咚咚咚！打鼓给龙舟加油！']],
      ['包粽', '包粽子', [[60, 79, 8], [43, 63, 7], [25, 70, 6]], ['粽喺邊度呀？撳一下啦！', '粽子在哪里呀？点一下吧！'], ['粽係用竹葉包住糯米。', '粽子是用竹叶包着糯米。']],
      ['掛香囊', '挂香囊', [[51, 71, 7], [72, 82, 6]], ['香囊喺邊度呀？撳一下啦！', '香囊在哪里呀？点一下吧！'], ['香囊香噴噴，保佑小朋友。', '香囊香喷喷，保佑小朋友。']],
      ['扒龍舟', '划龙舟', [[33, 57, 17]], ['龍舟喺邊度呀？撳一下啦！', '龙舟在哪里呀？点一下吧！'], ['大家一齊扒龍舟！', '大家一起划龙舟！']],
      ['龍舟衝線', '龙舟冲线', [[20, 70, 9]], ['龍舟嘅龍頭喺邊度呀？撳一下啦！', '龙舟的龙头在哪里呀？点一下吧！'], ['龍舟前面有個大龍頭！', '龙舟前面有个大龙头！']],
      ['食粽', '吃粽子', [[53, 60, 10]], ['一籠粽喺邊度呀？撳一下啦！', '一笼粽子在哪里呀？点一下吧！'], ['端午節，一家人食粽。', '端午节，一家人吃粽子。']],
    ],
  },
  newyear: {
    prefix: 'ny',
    scenes: [
      ['貼揮春', '贴春联', [[50, 66, 8]], ['揮春喺邊度呀？撳一下啦！', '春联在哪里呀？点一下吧！'], ['貼揮春，迎接新年！', '贴春联，迎接新年！']],
      ['團年飯', '团圆饭', [[50, 75, 8]], ['條魚喺邊度呀？撳一下啦！', '鱼在哪里呀？点一下吧！'], ['食魚，年年有餘！', '吃鱼，年年有余！']],
      ['派利是', '发红包', [[57, 67, 7]], ['利是喺邊度呀？撳一下啦！', '红包在哪里呀？点一下吧！'], ['收利是，要講多謝！', '收红包，要说谢谢！']],
      ['舞獅', '舞狮', [[34, 59, 12]], ['醒獅喺邊度呀？撳一下啦！', '舞狮在哪里呀？点一下吧！'], ['醒獅跳舞，好熱鬧！', '舞狮跳舞，好热闹！']],
      ['睇煙花', '看烟花', [[35, 15, 11], [58, 20, 10], [76, 15, 10], [45, 30, 9]], ['煙花喺邊度呀？撳一下啦！', '烟花在哪里呀？点一下吧！'], ['新年放煙花，好靚呀！', '新年放烟花，好漂亮！']],
      ['拜年', '拜年', [[84, 73, 9]], ['彩彩喺邊度呀？撳一下啦！', '彩彩在哪里呀？点一下吧！'], ['新年快樂，恭喜發財！', '新年快乐，恭喜发财！']],
    ],
  },
  yumcha: {
    prefix: 'yc',
    scenes: [
      ['去飲茶', '去饮茶', [[73, 65, 9]], ['點心車喺邊度呀？撳一下啦！', '点心车在哪里呀？点一下吧！'], ['點心車推點心嚟。', '点心车推点心来。']],
      ['斟茶', '倒茶', [[58, 62, 8]], ['茶壺喺邊度呀？撳一下啦！', '茶壶在哪里呀？点一下吧！'], ['斟茶要叩叩手指多謝。', '倒茶要敲敲手指说谢谢。']],
      ['點心車', '点心车', [[41, 72, 11]], ['蒸籠喺邊度呀？撳一下啦！', '蒸笼在哪里呀？点一下吧！'], ['點心喺蒸籠入面，熱辣辣！', '点心在蒸笼里，热乎乎！']],
      ['叉燒包', '叉烧包', [[50, 30, 11]], ['包包喺邊度呀？撳一下啦！', '包包在哪里呀？点一下吧！'], ['叉燒包軟綿綿。', '叉烧包软绵绵。']],
      ['食點心', '吃点心', [[39, 61, 6], [53, 56, 6]], ['蛋撻喺邊度呀？撳一下啦！', '蛋挞在哪里呀？点一下吧！'], ['蛋撻甜甜，好好味！', '蛋挞甜甜，真好吃！']],
      ['一家飲茶', '一家饮茶', [[51, 51, 7]], ['茶壺喺邊度呀？撳一下啦！', '茶壶在哪里呀？点一下吧！'], ['一家人飲茶，好開心！', '一家人饮茶，好开心！']],
    ],
  },
};

const lines: Line[] = [];
export const scenes = {} as Record<SceneThemeId, Scene[]>;

for (const [theme, { prefix, scenes: raw }] of Object.entries(RAW) as [SceneThemeId, (typeof RAW)[SceneThemeId]][]) {
  scenes[theme] = raw.map(([yue, pu, spots, find, fact], i) => {
    // own ids: ny_find_* already belongs to the 新年搵一搵 choice game
    const findLine = `${prefix}_sfind_${i + 1}`;
    const factLine = `${prefix}_sfact_${i + 1}`;
    lines.push({ id: findLine, yue: find[0], pu: find[1] }, { id: factLine, yue: fact[0], pu: fact[1] });
    return { img: img(theme, i + 1), label: { yue, pu }, findLine, factLine, spots };
  });
}

/* ---------- 動畫問答: 3 picture questions after each film ---------- */

const pick = (theme: SceneThemeId, n: number) => {
  const s = scenes[theme][n - 1];
  return { id: `${theme}${n}`, label: s.label, img: s.img };
};

type Q = { line: string; yue: string; pu: string; answer: [SceneThemeId, number]; others: [SceneThemeId, number][] };

const quiz = (themeId: SceneThemeId, guide: FestivalGuideId, prefix: string, qs: Q[]): ChoiceConfig => {
  qs.forEach((q) => lines.push({ id: q.line, yue: q.yue, pu: q.pu }));
  return {
    themeId,
    guide,
    title: { yue: '動畫問答', pu: '动画问答' },
    doneLine: `${prefix}_quiz_done`,
    wide: true,
    rounds: qs.map((q, i) => {
      const options = [pick(...q.answer), ...q.others.map((o) => pick(...o))];
      // answer position changes per question
      const rot = i % 3;
      return {
        promptLine: q.line,
        answer: options[0].id,
        options: [...options.slice(rot), ...options.slice(0, rot)].reverse(),
      };
    }),
  };
};

export const filmQuizzes: Record<SceneThemeId, ChoiceConfig> = {
  midautumn: quiz('midautumn', 'puff', 'ma', [
    { line: 'ma_quiz_1', yue: '小朋友，中秋節，我哋會食咩呀？', pu: '小朋友，中秋节，我们会吃什么呀？', answer: ['midautumn', 2], others: [['dragonboat', 6], ['newyear', 2]] },
    { line: 'ma_quiz_2', yue: '小朋友，中秋節晚上，你哋會提住咩呀？', pu: '小朋友，中秋节晚上，你们会提着什么呀？', answer: ['midautumn', 3], others: [['newyear', 1], ['dragonboat', 3]] },
    { line: 'ma_quiz_3', yue: '小朋友，月亮上面住咗邊個呀？', pu: '小朋友，月亮上面住着谁呀？', answer: ['midautumn', 5], others: [['newyear', 5], ['dragonboat', 1]] },
  ]),
  dragonboat: quiz('dragonboat', 'dongdong', 'db', [
    { line: 'db_quiz_1', yue: '小朋友，端午節，我哋會包咩呀？', pu: '小朋友，端午节，我们会包什么呀？', answer: ['dragonboat', 2], others: [['midautumn', 2], ['yumcha', 3]] },
    { line: 'db_quiz_2', yue: '小朋友，端午節，我哋會掛咩香噴噴嘅嘢呀？', pu: '小朋友，端午节，我们会挂什么香喷喷的东西呀？', answer: ['dragonboat', 3], others: [['midautumn', 3], ['newyear', 1]] },
    { line: 'db_quiz_3', yue: '小朋友，端午節有咩比賽呀？', pu: '小朋友，端午节有什么比赛呀？', answer: ['dragonboat', 4], others: [['newyear', 4], ['yumcha', 1]] },
  ]),
  newyear: quiz('newyear', 'caicai', 'ny', [
    { line: 'ny_quiz_1', yue: '小朋友，新年，我哋喺門口貼咩呀？', pu: '小朋友，新年，我们在门口贴什么呀？', answer: ['newyear', 1], others: [['dragonboat', 3], ['midautumn', 3]] },
    { line: 'ny_quiz_2', yue: '小朋友，新年，長輩會俾咩你哋呀？', pu: '小朋友，新年，长辈会给你们什么呀？', answer: ['newyear', 3], others: [['midautumn', 4], ['yumcha', 2]] },
    { line: 'ny_quiz_3', yue: '小朋友，新年，邊個出嚟跳舞呀？', pu: '小朋友，新年，谁出来跳舞呀？', answer: ['newyear', 4], others: [['dragonboat', 4], ['yumcha', 4]] },
  ]),
  yumcha: quiz('yumcha', 'baobao', 'yc', [
    { line: 'yc_quiz_1', yue: '小朋友，飲茶嘅時候，邊幅圖係斟茶呀？', pu: '小朋友，饮茶的时候，哪幅图是倒茶呀？', answer: ['yumcha', 2], others: [['newyear', 3], ['midautumn', 2]] },
    { line: 'yc_quiz_2', yue: '小朋友，邊幅圖有點心車推點心嚟呀？', pu: '小朋友，哪幅图有点心车推点心来呀？', answer: ['yumcha', 3], others: [['dragonboat', 2], ['newyear', 2]] },
    { line: 'yc_quiz_3', yue: '小朋友，邊個係叉燒包包包呀？', pu: '小朋友，谁是叉烧包包包呀？', answer: ['yumcha', 4], others: [['dragonboat', 1], ['newyear', 1]] },
  ]),
};

for (const prefix of ['ma', 'db', 'ny', 'yc']) {
  lines.push({ id: `${prefix}_quiz_done`, yue: '全部答啱！你好叻呀！', pu: '全部答对！你真棒！' });
}

lines.push(
  { id: 'scene_pick', yue: '揀一幅圖嚟拼！', pu: '选一幅图来拼！' },
  { id: 'scene_puzzle_intro', yue: '將拼圖拖返去啱嘅位置！', pu: '把拼图拖回对的位置！' },
  { id: 'scene_snap', yue: '啱啦！', pu: '对了！' },
  { id: 'scene_retry', yue: '再試吓！', pu: '再试试！' },
  { id: 'scene_done', yue: '拼好啦！好叻呀！', pu: '拼好了！真棒！' },
  {
    id: 'theme_pick_hint',
    yue: '{name}，想玩咩呀？撳一張卡仔啦！',
    pu: '{name}，想玩什么呀？点一张卡片吧！',
    audioText: { yue: '小朋友，想玩咩呀？撳一張卡仔啦！', pu: '小朋友，想玩什么呀？点一张卡片吧！' },
  },
  { id: 'scene_find_retry', yue: '唔係呢度，再搵吓！', pu: '不是这里，再找找！' },
  { id: 'ny_decor_intro', yue: '新年到！將揮春、燈籠同炮仗拖去門口啱嘅位置！', pu: '新年到！把春联、灯笼和鞭炮拖到门口对的位置！' },
  { id: 'ny_decor_fact_faichun', yue: '揮春貼喺門上，祝大家新年好運！', pu: '春联贴在门上，祝大家新年好运！' },
  { id: 'ny_decor_fact_lantern', yue: '紅燈籠掛高高，好喜慶！', pu: '红灯笼挂高高，好喜庆！' },
  { id: 'ny_decor_fact_firecracker', yue: '炮仗掛喺門口兩邊，熱熱鬧鬧！', pu: '鞭炮挂在门口两边，热热闹闹！' },
  { id: 'ny_decor_wrong_faichun', yue: '揮春要貼喺門上呀！', pu: '春联要贴在门上呀！' },
  { id: 'ny_decor_wrong_lantern', yue: '燈籠要掛喺高啲嘅位呀！', pu: '灯笼要挂在高一点的地方呀！' },
  { id: 'ny_decor_wrong_firecracker', yue: '炮仗要掛喺門口兩邊呀！', pu: '鞭炮要挂在门口两边呀！' },
  { id: 'ny_decor_done', yue: '門口好靚好熱鬧！新年快樂！', pu: '门口好漂亮好热闹！新年快乐！' },
);

export const sceneLines = lines;
