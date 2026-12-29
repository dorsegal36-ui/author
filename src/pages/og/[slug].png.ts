import type { APIRoute } from 'astro';
import { getPublishedStories, getStorySlug, storiesByLanguage, type Story } from '@/lib/stories';
import { partTitle, seriesLabel } from '@/lib/series.mjs';
import { shelfPreview, storyPreview } from '@/lib/previewImage.mjs';
import { readingMinutes } from '@/lib/storyReading.mjs';

export async function getStaticPaths() {
  const stories = await getPublishedStories();
  return [
    { params: { slug: 'home' }, props: { stories } },
    ...stories.map((story) => ({ params: { slug: getStorySlug(story) }, props: { story, stories } }))
  ];
}

export const GET: APIRoute = async ({ props }) => {
  const { story, stories } = props as { story?: Story; stories: Story[] };
  const png = story
    ? await storyPreview({
        title: partTitle(story.data),
        language: story.data.language,
        label: seriesLabel(story, stories)
      })
    : await shelfPreview(
        storiesByLanguage(stories)
          .flatMap((group) => group.stories)
          .map((item) => ({ title: item.data.title, language: item.data.language, minutes: readingMinutes(item.body) }))
      );
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
