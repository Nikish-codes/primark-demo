/** Primark's blog posts (from their site, cleaned by tools/assets/make_blog.py), newest first. */
import type { ImageMetadata } from 'astro';
import raw from './blog-posts.json';

const images = Object.fromEntries(
  Object.entries(import.meta.glob<{ default: ImageMetadata }>('../assets/media/blog/*.{jpg,webp}', { eager: true })).map(([k, v]) => [k.split('/').pop()!, v.default]),
);

export interface Post { slug: string; title: string; date: string; excerpt: string; minutes: number; html: string; img: ImageMetadata }
export const posts: Post[] = (raw as (Omit<Post, 'img'> & { image: string })[]).map((p) => ({ ...p, img: images[p.image] }));
export const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
