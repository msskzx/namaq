type Part = string | number;

export const reportId = (...parts: Part[]) => JSON.stringify(['REPORT', ...parts.map(String)]);
export const lexiconEntryId = (...parts: Part[]) => JSON.stringify(['LEXICON_ENTRY', ...parts.map(String)]);
