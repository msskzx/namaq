export type ModelFile = { url: string; file: string; bytes: number; md5: string };

export const VOICE_MODEL = {
  url: 'https://huggingface.co/Hisnlabs/tajweed-v2/resolve/b3b0503d32b4d9a8a0447880b4564fd3e9d69c15/onnx/model-int8.onnx',
  file: 'tajweed-v2-int8.onnx',
  bytes: 23_173_931,
  md5: '5ee70557b7475e834e05f42b291ac0e9',
  hafs: 0,
  symbols: ["ء", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي", "ا", "ۦ", "ۥ", "َ", "ُ", "ِ", "۪", "ـ", "ٲ", "ڇ", "ں", "۾", "ۜ", "ؙ"] as readonly string[],
};

export const LETTER_MODEL = {
  url: 'https://huggingface.co/Abdou/quran-asr-small/resolve/8671b275faf7169c20d2c852520a056c4c4b8cfa/model.int8.onnx',
  file: 'quran-asr-small-int8.onnx',
  bytes: 36_081_762,
  md5: '7bb5013a682842553f532bc6194cd953',
  symbols: ["ء", "ا", "ب", "ت", "ث", "ج", "ح", "خ", "د", "ذ", "ر", "ز", "س", "ش", "ص", "ض", "ط", "ظ", "ع", "غ", "ف", "ق", "ك", "ل", "م", "ن", "ه", "و", "ي", " "] as readonly string[],
};
