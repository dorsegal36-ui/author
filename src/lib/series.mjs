// "Memorias del abuelo - 2 - Un viaje hacia el sol" -> "Un viaje hacia el sol"
export function partTitle(data) {
  if (!data.series) return data.title;
  const prefix = `${data.series} - ${data.part} - `;
  return data.title.startsWith(prefix) ? data.title.slice(prefix.length) : data.title;
}

export function seriesParts(story, stories) {
  if (!story.data.series) return [];
  return stories
    .filter((other) => other.data.series === story.data.series)
    .sort((a, b) => a.data.part - b.data.part);
}

export function seriesLabel(story, stories) {
  const parts = seriesParts(story, stories);
  return parts.length ? `${story.data.series}, part ${story.data.part} of ${parts.length}` : '';
}

// The next part of a series, otherwise the next story in the same language.
export function findNextStory(story, stories) {
  const parts = seriesParts(story, stories);
  const nextPart = parts[parts.indexOf(story) + 1];
  if (nextPart) return nextPart;

  const sameLanguage = stories.filter((other) => other.data.language === story.data.language);
  const start = sameLanguage.indexOf(story);
  const following = [...sameLanguage.slice(start + 1), ...sameLanguage.slice(0, start)];
  const next = following.find((other) => !story.data.series || other.data.series !== story.data.series);
  // Always enter a series at its first part.
  return next ? (seriesParts(next, stories)[0] ?? next) : undefined;
}
