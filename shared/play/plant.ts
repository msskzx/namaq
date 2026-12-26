export type StageId = 'dig' | 'drop' | 'cover' | 'rain' | 'sprout' | 'palm' | 'pick' | 'done';
export type Stage = { id: StageId; says: string; by: 'hand' | 'itself' };

export const STAGES: readonly Stage[] = [
  { id: 'dig', says: 'احْفِرِ الأَرْض', by: 'hand' },
  { id: 'drop', says: 'ضَعِ النَّوَاةَ فِي الحُفْرَة', by: 'hand' },
  { id: 'cover', says: 'غَطِّهَا بِالتُّرَاب', by: 'hand' },
  { id: 'rain', says: 'أَنْزَلَ اللهُ المَطَر', by: 'itself' },
  { id: 'sprout', says: 'أَنْبَتَهَا الله', by: 'itself' },
  { id: 'palm', says: 'كَبُرَتِ النَّخْلَة', by: 'itself' },
  { id: 'pick', says: 'اقْطِفِ التَّمْر', by: 'hand' },
  { id: 'done', says: 'الحَمْدُ لِلَّه. انْتَهَتِ اللُّعْبَة', by: 'itself' },
];

export const LAST_STAGE = STAGES.length - 1;
export const stageAt = (id: StageId) => STAGES.findIndex(stage => stage.id === id);

export const afterHand = (at: number, id: StageId) => (STAGES[at].id === id && STAGES[at].by === 'hand' ? at + 1 : at);
export const afterWait = (at: number, id: StageId) => (STAGES[at].id === id && STAGES[at].by === 'itself' && at < LAST_STAGE ? at + 1 : at);

export const DATES = 5;
