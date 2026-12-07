const QUOTED = /^«/u;

export const inQuotes = (text: string) => (QUOTED.test(text) ? text : `«${text}»`);

export const quoted = (title: string) => (QUOTED.test(title) ? ` ${title}` : `: ${title}`);

export const storyNamed = (name: string) => `قصة ${inQuotes(name)}`;
