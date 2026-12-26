import { error } from '@sveltejs/kit';
import { get, list } from '../../../lib/server/transmissions.js';

export const entries = () => list().map(({ slug }) => ({ slug }));

export function load({ params }) {
  const piece = get(params.slug);
  if (!piece) error(404, 'No such transmission');
  return { piece };
}
