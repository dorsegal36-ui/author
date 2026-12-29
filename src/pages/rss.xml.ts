import type { APIRoute } from 'astro';
import { getPublishedStories, getStorySlug } from '@/lib/stories';
import { SITE_AUTHOR, SITE_NAME } from '@/lib/site.mjs';
import { storyOpening } from '@/lib/storyReading.mjs';

const escapeXml = (value: string) =>
  value.replace(/[<>&"']/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[char]!);

// The feed that readers' apps and the email service watch for new stories.
export const GET: APIRoute = async ({ site }) => {
  const base = `${site!.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}`;
  const items = (await getPublishedStories()).map((story) => {
    const link = `${base}/stories/${encodeURIComponent(getStorySlug(story))}`;
    return `<item><title>${escapeXml(story.data.title.trim())}</title><link>${link}</link><guid>${link}</guid><pubDate>${story.data.publishedAt.toUTCString()}</pubDate><description>${escapeXml(storyOpening(story.body))}</description></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${SITE_NAME}</title><link>${base}/</link><description>Short stories by ${SITE_AUTHOR}, in Hebrew, Spanish and English.</description>${items.join('')}</channel></rss>`,
    { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } }
  );
};
