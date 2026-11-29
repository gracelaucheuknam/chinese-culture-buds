import type { ChoiceConfig } from '../../activities/ChoiceGame';
import { assets } from '../assets';
import type { Theme } from './types';

const p = assets.newyear.props;
const opt = (id: string, yue: string, pu: string, img: string, emoji?: string) => ({ id, label: { yue, pu }, img, emoji });

const faiChun = opt('faichun', '揮春', '挥春', p.faiChun);
const lantern = opt('lantern', '紅燈籠', '红灯笼', p.lanternRed, '🏮');
const redPacket = opt('packet', '利是', '红包', p.redPacket, '🧧');
const nianGou = opt('niangou', '年糕', '年糕', p.nianGou);
const mooncake = opt('mooncake', '月餅', '月饼', p.mooncake, '🥮');
const zongzi = opt('zongzi', '糭', '粽子', p.zongzi);
const tangerine = opt('tangerine', '年桔', '年桔', p.tangerine, '🍊');

const findConfig: ChoiceConfig = {
  themeId: 'newyear',
  guide: 'caicai',
  title: { yue: '新年搵一搵', pu: '新年找一找' },
  doneLine: 'ny_find_done',
  rounds: [
    { promptLine: 'ny_find_1', answer: 'faichun', options: [lantern, faiChun, redPacket] },
    { promptLine: 'ny_find_2', answer: 'niangou', options: [mooncake, zongzi, nianGou] },
    { promptLine: 'ny_find_3', answer: 'packet', options: [redPacket, tangerine, faiChun] },
  ],
};

export const newyear: Theme = {
  id: 'newyear',
  status: 'ready',
  title: { yue: '農曆新年', pu: '农历新年' },
  guide: 'caicai',
  outfit: 'daily',
  mapPin: 'newyear',
  sticker: { id: 'newyear', name: { yue: '新年小達人', pu: '新年小达人' } },
  bg: assets.newyear.story.bgDoor,
  welcomeLine: 'ny_welcome',
  completeLine: 'ny_complete',
  activities: [
    {
      id: 'ny_film',
      type: 'film',
      title: { yue: '彩彩賀新年', pu: '彩彩贺新年' },
    },
    {
      id: 'ny_decor',
      type: 'decor',
      title: { yue: '貼揮春', pu: '贴春联' },
      icon: assets.newyear.props.faiChun,
    },
    {
      id: 'ny_find',
      type: 'choice',
      title: { yue: '新年搵一搵', pu: '新年找一找' },
      icon: p.redPacket,
      config: findConfig,
    },
    {
      id: 'ny_puzzle',
      type: 'scenepuzzle',
      title: { yue: '拼一拼', pu: '拼一拼' },
      config: { themeId: 'newyear', guide: 'caicai' },
    },
  ],
};
