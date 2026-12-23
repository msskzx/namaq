export const plain = (text: string) => text.replace(/[ً-ْٰـ]/g, '');
export const nameOf = (person: { slug: string; name: string }) => (person.slug === 'prophet-muhammad' && !person.name.includes('ﷺ') ? `${person.name} ﷺ` : person.name);
