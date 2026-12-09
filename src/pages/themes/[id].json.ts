// Serves each theme's file at /themes/<id>.json, exactly as the plugin installs it.

import type { APIRoute, GetStaticPaths } from 'astro';
import { themes } from '../../data/themes';

export const getStaticPaths: GetStaticPaths = () => themes.map((t) => ({ params: { id: t.id }, props: { json: t.json } }));

export const GET: APIRoute = ({ props }) =>
  new Response(props.json as string, { headers: { 'Content-Type': 'application/json' } });
