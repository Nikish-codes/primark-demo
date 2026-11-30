/**
 * Project content for the demo. Every figure comes from Primark's own brochures, website or films
 * (see docs/primark/primark-research-and-offer.md). In production this moves into the Keystatic editor.
 */
import type { ImageMetadata } from 'astro';

import inPosterWide from '../assets/media/projects/inspira/poster-wide.jpg';
import inPosterTall from '../assets/media/projects/inspira/poster-tall.jpg';
import inTowers from '../assets/media/projects/inspira/towers.jpg';
import inEntrance from '../assets/media/projects/inspira/entrance-hq.jpg';
import inAerial from '../assets/media/projects/inspira/aerial.webp';
import inWalk from '../assets/media/projects/inspira/central-walk.jpg';
import inPlay from '../assets/media/projects/inspira/play-court.jpg';
import inSport from '../assets/media/projects/inspira/sport.jpg';
import inGarden from '../assets/media/projects/inspira/garden.jpg';
import inCentral from '../assets/media/projects/inspira/central.webp';
import inClub from '../assets/media/projects/inspira/details/clubhouse.jpg';
import inPlan from '../assets/media/projects/inspira/masterplan.webp';

import nwPosterWide from '../assets/media/projects/northwave/poster-wide.jpg';
import nwPosterTall from '../assets/media/projects/northwave/poster-tall.jpg';
import nwEntrance from '../assets/media/projects/northwave/entrance.jpg';
import nwAerial from '../assets/media/projects/northwave/aerial.jpg';
import nwViews from '../assets/media/projects/northwave/views.webp';
import nwStreet from '../assets/media/projects/northwave/street.jpg';
import nwKitchen from '../assets/media/projects/northwave/kitchen.jpg';
import nwIvory from '../assets/media/projects/northwave/club-ivory.jpg';
import nwRyse from '../assets/media/projects/northwave/club-ryse.jpg';
import nwPlan from '../assets/media/projects/northwave/masterplan.jpg';
import nwP1 from '../assets/media/projects/northwave/progress-1.webp';
import nwP2 from '../assets/media/projects/northwave/progress-2.webp';
import nwP3 from '../assets/media/projects/northwave/progress-3.webp';
import nwP4 from '../assets/media/projects/northwave/progress-4.webp';
import nwP5 from '../assets/media/projects/northwave/progress-5.webp';
import nwP6 from '../assets/media/projects/northwave/progress-6.webp';
import nwP7 from '../assets/media/projects/northwave/progress-7.webp';

export interface Project {
  slug: string;
  name: string;
  place: string;
  status: string;
  rera: string;
  accent: string; // the project's own colour, used sparingly
  specs: [string, string][];
  film?: string;
  visitFilm?: string; // the film behind 'Come and see for yourself'
  posterWide: ImageMetadata;
  posterTall: ImageMetadata;
  statement: string; // may contain one <em>…</em>
  stats: { n: string; suffix?: string; label: string }[];
  gallery: { img: ImageMetadata; title: string; alt: string }[];
  feature: { label: string; title: string; main: ImageMetadata; small: ImageMetadata; alt: [string, string]; highs: { big: string; text: string }[]; smallFit?: boolean };
  homes: { type: string; area: string; note: string }[];
  price?: string;
  offer?: string;
  amenities: { group: string; img: ImageMetadata; items: string[] }[];
  plan: { img: ImageMetadata; note: string; dark?: boolean };
  location?: { place: string; mins: number }[];
  progress?: { img: ImageMetadata; caption: string }[];
  progressNote?: string;
}

export const projects: Project[] = [
  {
    slug: 'inspira',
    name: 'Inspira',
    place: 'Miyapur',
    status: 'Ready to move',
    rera: 'P02400006151',
    accent: '#8fb8a0',
    specs: [['Status', 'Ready to move'], ['Location', 'Miyapur, Hyderabad'], ['Land', '6 acres'], ['Towers', '4, seventeen floors'], ['Homes', '884'], ['Layouts', '2 and 3 BHK'], ['Sizes', '1,215 – 2,325 sq ft'], ['RERA', 'P02400006151']],
    film: '/media/films/inspira-hero',
    visitFilm: '/media/films/inspira-visit',
    posterWide: inPosterWide,
    posterTall: inPosterTall,
    statement: 'Four towers around Inspira Central: a long, car-free courtyard where children play safely and neighbours <em>become friends.</em>',
    stats: [
      { n: '6', label: 'Acres' },
      { n: '4', label: 'Towers' },
      { n: '17', label: 'Floors' },
      { n: '884', label: 'Homes' },
    ],
    gallery: [
      { img: inAerial, title: 'From above', alt: 'Inspira from above: four towers around a long garden' },
      { img: inEntrance, title: 'Arrival', alt: 'The Inspira entrance' },
      { img: inTowers, title: 'The towers', alt: 'Inspira towers seen from the road' },
      { img: inWalk, title: 'Inspira Central', alt: 'The garden walk between the towers, from above' },
      { img: inGarden, title: 'Garden walk', alt: 'A shaded garden path with seating' },
    ],
    feature: {
      label: 'The clubhouse',
      title: 'Nine floors, <em>one address.</em>',
      main: inClub,
      small: inCentral,
      alt: ['The nine-storey clubhouse at Inspira', 'Inspira Central, the courtyard between the towers'],
      highs: [{ big: '9 storeys', text: 'A clubhouse that rises nine floors' }, { big: 'Rooftop', text: 'Infinity pool above Miyapur' }, { big: 'Lawn', text: 'Its own clubhouse lawn for gatherings' }],
    },
    homes: [
      { type: '2 BHK', area: '1,215 – 1,240', note: 'East and west facing' },
      { type: '3 BHK', area: '1,455 – 2,325', note: 'Nine layouts, east and west facing' },
    ],
    offer: 'No EMIs for one year*',
    amenities: [
      { group: 'Clubhouse', img: inEntrance, items: ['Rooftop infinity pool', 'Gym', 'Spa', 'Yoga', 'Mini theatre', 'Indoor games', 'Co-working space', 'Guest rooms', 'Library', 'Senior citizens’ lounge', 'Supermarket', 'Cafeteria'] },
      { group: 'Sport', img: inSport, items: ['Multipurpose court', 'Half basketball court', 'Volleyball court', 'Cricket practice net', 'Skating rink', 'Cycling track', 'Fitness station'] },
      { group: 'Gardens', img: inGarden, items: ['Central plaza', 'Linear water body', 'Party lawn', 'Amphitheatre', 'Yoga lawn and deck', 'Pet park'] },
      { group: 'Children', img: inPlay, items: ['Children’s play area', 'Play court', 'Kids’ seating area'] },
    ],
    plan: { img: inPlan, note: '35 landscape features across six acres, with the clubhouse at the entrance.' },
    location: [
      { place: 'Narenn Gardens', mins: 1 },
      { place: 'DMart', mins: 2 },
      { place: 'Miyapur Metro', mins: 5 },
      { place: 'HITEC City', mins: 15 },
    ],
  },
  {
    slug: 'northwave',
    name: 'Northwave',
    place: 'Bahadurpally',
    status: 'Under construction',
    rera: 'P02200007723',
    accent: '#7bbbde',
    specs: [['Status', 'Under construction'], ['Location', 'Bahadurpally, Hyderabad'], ['Land', '13.5 acres'], ['Blocks', '14'], ['Homes', '1,026'], ['Layouts', '2, 2.5 and 3 BHK'], ['Sizes', '1,295 – 1,810 sq ft'], ['Price', 'From ₹5,199 per sq ft'], ['RERA', 'P02200007723']],
    film: '/media/films/northwave-hero',
    visitFilm: '/media/films/northwave-visit',
    posterWide: nwPosterWide,
    posterTall: nwPosterTall,
    statement: 'A gated community for 1,026 families on 13.5 acres, with a hundred ways to spend a weekend <em>without leaving home.</em>',
    stats: [
      { n: '13.5', label: 'Acres' },
      { n: '14', label: 'Blocks' },
      { n: '1026', label: 'Homes' },
      { n: '100', suffix: '+', label: 'Amenities' },
    ],
    gallery: [
      { img: nwEntrance, title: 'Arrival', alt: 'The Northwave entrance' },
      { img: nwAerial, title: '13.5 acres', alt: 'Northwave from above, surrounded by trees' },
      { img: nwViews, title: 'Open views', alt: 'Northwave blocks across open land' },
      { img: nwStreet, title: 'Tree-lined streets', alt: 'A tree-lined street inside Northwave' },
      { img: nwKitchen, title: 'Inside the homes', alt: 'A kitchen in a Northwave home' },
    ],
    feature: {
      label: 'Two clubhouses',
      title: 'Club Ivory and <em>Club Ryse.</em>',
      main: nwIvory,
      small: nwRyse,
      alt: ['Club Ivory', 'Club Ryse'],
      highs: [{ big: '2', text: 'Clubhouses: Club Ivory and Club Ryse' }, { big: 'Triple-height', text: 'Indoor badminton court' }, { big: '3', text: 'Multipurpose halls' }],
    },
    homes: [
      { type: '2 BHK', area: '1,295 – 1,300', note: 'East and west facing' },
      { type: '2.5 BHK', area: '1,465 – 1,540', note: 'East and west facing' },
      { type: '3 BHK', area: '1,585 – 1,810', note: 'East and west facing' },
    ],
    price: '₹5,199 per sq ft',
    offer: '₹200 off per sq ft — limited-period benefit*',
    amenities: [
      { group: 'Clubhouses', img: nwRyse, items: ['Badminton courts', 'Squash court', 'Theatre', 'Multipurpose hall', 'Women’s gym and spa', 'Yoga room', 'Conference room', 'Cafeteria', 'Supermarket', 'Nursery', 'Dispensary'] },
      { group: 'Outdoors', img: nwStreet, items: ['Jogging track', 'Outdoor fitness station', 'Multi-use play court', 'Mini golf', 'Reflexology path', 'Yoga under pergola'] },
      { group: 'Gardens', img: nwAerial, items: ['Aroma garden', 'Herbal garden', 'Butterfly garden', 'Cascading water feature', 'Cultural plaza', 'BBQ party lawn'] },
      { group: 'Children', img: nwViews, items: ['Skywalk with slides', 'Kids’ play area', 'Trampoline garden', 'Pet park'] },
    ],
    plan: { img: nwPlan, note: 'Fourteen blocks around a ring of gardens, with a clubhouse at each end.', dark: true },
    progressNote: 'Site photos from September and December 2025, across the fourteen blocks at Bahadurpally.',
    progress: [
      { img: nwP1, caption: 'Dec 2025 · From above' },
      { img: nwP2, caption: 'Sep 2025 · Across the site' },
      { img: nwP3, caption: 'Sep 2025 · Blocks rising' },
      { img: nwP4, caption: 'Sep 2025 · Upper floors' },
      { img: nwP5, caption: 'Sep 2025 · Podium and blocks' },
      { img: nwP6, caption: 'Sep 2025 · Facades' },
      { img: nwP7, caption: 'Sep 2025 · Block detail' },
    ],
  },
];
