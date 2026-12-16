import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { socialCard } from '../../lib/social';

export async function getStaticPaths() {
  const editions = await getCollection('editions', e => !e.data.draft);
  const cards = [socialCard(), ...editions.map(e => socialCard(e.data.cover))];
  return Array.from(new Map(cards.map(({ hash, source }) =>
    [hash, { params: { hash }, props: { source } }]
  )).values());
}

export const GET: APIRoute = async ({ props }) => {
  const image = sharp(props.source);
  const { width, height } = await image.metadata();
  // The 3:2 edition template has decorative floor space below the four icons.
  // Keep the top edge fixed and allow another 15px per edge for X's 2:1 crop.
  const card = width * 2 === height * 3
    ? image.resize(1080, 630, { position: 'north' })
        .extend({ left: 60, right: 60, extendWith: 'copy' })
    : image.resize(1200, 630, { fit: 'contain', background: '#05050b' });
  const png = await card.flatten({ background: '#05050b' }).png().toBuffer();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
