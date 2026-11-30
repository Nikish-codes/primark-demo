/**
 * Everything the site assistant knows, compiled from the same data the pages use.
 * Built once at build time as /assistant.json and loaded only when someone opens the assistant.
 */
import type { APIRoute } from 'astro';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { current, delivered, deliveredSqft, spec, homes } from '../data/catalog';
import { details } from '../data/details';
import marvelImg from '../assets/media/projects/marvel/garden-tower.jpg';

const strip = (s: string) => s.replace(/<[^>]+>/g, '');
const thumb = async (img: ImageMetadata) => (await getImage({ src: img, width: 560, format: 'webp', quality: 72 })).src;

export const GET: APIRoute = async () => {
  const projects = await Promise.all(current.map(async (p) => {
    const d = details[p.slug];
    return {
      slug: p.slug,
      name: p.name,
      place: p.place,
      status: p.status,
      rera: p.rera,
      accent: p.accent,
      img: await thumb(p.posterWide),
      statement: strip(p.statement),
      location: spec(p, 'Location'),
      land: spec(p, 'Land'),
      build: spec(p, 'Towers') || spec(p, 'Blocks') || spec(p, 'Building'),
      homes: homes(p),
      layouts: spec(p, 'Layouts'),
      sizes: spec(p, 'Sizes'),
      price: spec(p, 'Price') || spec(p, 'Budget'),
      completion: spec(p, 'Completion'),
      approval: spec(p, 'Approval'),
      offer: p.offer,
      types: p.homes,
      highs: p.feature.highs,
      amenities: (d?.amenities ?? p.amenities).map((a) => ({ group: a.group, items: a.items })),
      near: d?.location ?? [],
      specs: d?.specs ?? [],
      units: d?.units,
      plans: (d?.plans ?? []).length,
      brochure: d?.brochure,
      address: d?.address,
      map: d ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(d.map) : undefined,
      trust: d?.trust,
    };
  }));

  // The pre-launch project has its own page and no RERA registration yet, so it is described separately.
  const upcoming = {
    slug: 'marvel-of-miyapur-3',
    name: 'Marvel of Miyapur 3.0',
    place: 'Miyapur',
    status: 'Pre-launch',
    img: await thumb(marvelImg),
    address: 'Opposite D-Mart, Miyapur, Hyderabad',
    layouts: '3 BHK only',
    sizes: '1,855 – 2,550 sq ft',
    build: '10 blocks, A to J, four homes a floor',
    statement: 'An exclusive 3 BHK community opposite D-Mart, Miyapur, where every home is a corner home.',
    views: [['Garden View', '1,855'], ['Open View', '2,065'], ['Premium View', '2,275'], ['Signature Sky View', '2,550']],
    amenities: ['Swimming pool', 'Children’s play area', 'Climbing wall', 'Banquet hall', 'Games room'],
    near: ['Miyapur X Roads', 'Allwyn X Roads', 'JNTU', 'Kondapur', 'HITEC City', 'Mindspace', 'Gachibowli', 'Outer Ring Road', 'Financial District'],
  };

  const company = {
    since: 2009,
    delivered: delivered.length,
    deliveredSqft,
    cities: [...new Set(delivered.map((d) => d.city))],
    recent: delivered.slice(0, 6).map((d) => ({ name: d.name, place: d.place, city: d.city, year: d.year })),
    phone: '+91 89519 81122',
    tel: '+918951981122',
    whatsapp: '917702237238',
    office: 'Plot 193C, C Block, Raghavendra Colony, Kondapur, Hyderabad 500084',
    officeMap: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Primark Projects, Raghavendra Colony, Kondapur, Hyderabad 500084'),
  };

  return new Response(JSON.stringify({ projects, upcoming, company }), { headers: { 'Content-Type': 'application/json' } });
};
