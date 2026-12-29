const WORDS_PER_MINUTE = 200;

function plainText(markdown) {
  return String(markdown ?? '')
    .replace(/\\([^\w\s])/g, '$1')
    .replace(/[*_#>`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function readingMinutes(markdown) {
  const words = plainText(markdown).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function formatReadingTime(markdown) {
  return `${readingMinutes(markdown)} min read`;
}

// The opening of a story: whole sentences up to maxWords, or a clean cut if the first one is longer.
export function storyOpening(markdown, maxWords = 45) {
  const text = plainText(markdown);
  const words = text.split(' ');
  if (words.length <= maxWords) return text;

  const cut = words.slice(0, maxWords).join(' ');
  const sentences = cut.match(/^.*[.!?]["”']?(?=\s)/)?.[0];
  if (sentences && sentences.split(' ').length >= 15) return sentences;
  return `${cut.replace(/[,;:.\-–]+$/, '')}…`;
}
