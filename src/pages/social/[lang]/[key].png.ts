import type { APIRoute } from 'astro';
import { languages, studies } from '../../../data/studies';
import { renderCard } from '../../../social/card';

export function getStaticPaths() {
  return languages.flatMap(lang => [undefined, ...studies].map(study => ({
    params: { lang, key: study?.id ?? 'home' },
    props: { lang, study },
  })));
}

export const GET: APIRoute = async ({ props }) => {
  const png = await renderCard(props.lang, props.study);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
