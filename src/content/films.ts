import type { Line } from './types';

/**
 * 節日習俗動畫 — one 30-second Seedance 2.5 film per festival (480p, no speech, music only).
 * The app narrates each scene itself: every cue calls playLine(), which plays
 * public/assets/audio/<lang>/<lineId>.mp3 when it exists, otherwise the device's Cantonese voice.
 * All four films were checked frame by frame: six scenes of ~5 s each, in this line order.
 */
export type FilmCue = { at: number; line: string };

export type FilmConfig = {
  /** File name under public/assets/films/ */
  file: string;
  /** Still shown before the film starts (first frame). */
  poster: string;
  cues: FilmCue[];
};

const base = `${import.meta.env.BASE_URL}assets/films/`;
const SCENE_STARTS = [0.6, 5.4, 10.4, 15.4, 20.4, 25.4];
const cuesFor = (prefix: string): FilmCue[] =>
  SCENE_STARTS.map((at, i) => ({ at, line: `${prefix}_film_${i + 1}` }));

const film = (id: string, prefix: string): FilmConfig => ({
  file: `${base}${id}.mp4`,
  poster: `${base}${id}.webp`,
  cues: cuesFor(prefix),
});

/** Keyed by activity id (see content/themes). */
export const films: Record<string, FilmConfig> = {
  ma_film: film('midautumn', 'ma'),
  db_film: film('dragonboat', 'db'),
  ny_film: film('newyear', 'ny'),
  yc_film: film('yumcha', 'yc'),
};

export function getFilm(activityId: string): FilmConfig | undefined {
  return films[activityId];
}

const l = (id: string, yue: string, pu: string): Line => ({ id, yue, pu });

export const filmLines: Line[] = [
  // 中秋《胖胖陪你過中秋》
  l('ma_film_1', '我係胖胖！今晚係中秋節，月亮好圓呀！', '我是胖胖！今晚是中秋节，月亮好圆呀！'),
  l('ma_film_2', '一家人一齊食月餅。', '一家人一起吃月饼。'),
  l('ma_film_3', '提燈籠，閃呀閃！', '提灯笼，闪呀闪！'),
  l('ma_film_4', '仲有甜甜嘅柚子。', '还有甜甜的柚子。'),
  l('ma_film_5', '月亮上面有嫦娥同玉兔。', '月亮上面有嫦娥和玉兔。'),
  l('ma_film_6', '中秋節快樂！', '中秋节快乐！'),
  // 端午《咚咚嘅龍舟日》
  l('db_film_1', '我係咚咚！咚咚咚，端午節到啦！', '我是咚咚！咚咚咚，端午节到啦！'),
  l('db_film_2', '我哋一齊包粽。', '我们一起包粽子。'),
  l('db_film_3', '掛個香囊，香噴噴。', '挂个香囊，香喷喷。'),
  l('db_film_4', '龍舟比賽開始啦！', '龙舟比赛开始啦！'),
  l('db_film_5', '衝呀！好叻呀！', '冲呀！真棒！'),
  l('db_film_6', '端午節快樂！', '端午节快乐！'),
  // 新年《彩彩賀新年》
  l('ny_film_1', '我係彩彩！新年到，貼揮春！', '我是彩彩！新年到，贴春联！'),
  l('ny_film_2', '一家人食團年飯。', '一家人吃团圆饭。'),
  l('ny_film_3', '恭喜發財！', '恭喜发财！'),
  l('ny_film_4', '醒獅出場啦！', '舞狮出场啦！'),
  l('ny_film_5', '睇煙花，好靚呀！', '看烟花，好漂亮！'),
  l('ny_film_6', '新年快樂！', '新年快乐！'),
  // 飲茶《包包帶你去飲茶》
  l('yc_film_1', '早晨！我係包包，我哋去飲茶！', '早上好！我是包包，我们去饮茶！'),
  l('yc_film_2', '斟茶，叩叩手指多謝。', '倒茶，用手指敲敲说谢谢。'),
  l('yc_film_3', '蝦餃、燒賣，好多點心！', '虾饺、烧卖，好多点心！'),
  l('yc_film_4', '我係叉燒包包包！', '我是叉烧包包包！'),
  l('yc_film_5', '一齊食，好開心。', '一起吃，好开心。'),
  l('yc_film_6', '下次再嚟飲茶！', '下次再来饮茶！'),
];
