import type { Line } from '../types';

export const avatarLines: Line[] = [
  {
    id: 'avatar_name',
    yue: '請家長幫小朋友輸入名字啦！',
    pu: '请家长帮小朋友输入名字喔！',
  },
  {
    id: 'avatar_head',
    yue: '小朋友，你係咩生肖呀？揀一隻你鍾意嘅啦～',
    pu: '小朋友，你是什么生肖呀？选一只你喜欢的吧～',
  },
  {
    id: 'avatar_gender',
    yue: '你係小男孩定小女孩呀？',
    pu: '你是小男孩还是小女孩呀？',
  },
  {
    id: 'avatar_done',
    yue: '{name}，我哋出發啦！',
    pu: '{name}，我们出发啦！',
    audioText: {
      yue: '我哋出發啦！',
      pu: '我们出发啦！',
    },
  },
  {
    id: 'start_welcome_back',
    yue: '歡迎返嚟，{name}！',
    pu: '欢迎回来，{name}！',
    audioText: {
      yue: '歡迎返嚟！',
      pu: '欢迎回来！',
    },
  },
];
