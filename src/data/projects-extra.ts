/**
 * Econest, De Stature and Anu 50 West. Figures come from Primark's brochures (Econest p05/p11/p12,
 * De Stature pp. 4–12), their Anu 50 West banners, and docs/primark/primark-research-and-offer.md.
 */
import type { Project } from './projects';

import ecPosterWide from '../assets/media/projects/econest/poster-wide.jpg';
import ecPosterTall from '../assets/media/projects/econest/poster-tall.jpg';
import ecAerial from '../assets/media/projects/econest/aerial.jpg';
import ecEntrance from '../assets/media/projects/econest/entrance.jpg';
import ecDusk from '../assets/media/projects/econest/dusk.jpg';
import ecBlocks from '../assets/media/projects/econest/blocks.jpg';
import ecAerialRoad from '../assets/media/projects/econest/aerial-road.jpg';
import ecGarden from '../assets/media/projects/econest/garden.jpg';
import ecClub from '../assets/media/projects/econest/clubhouse.jpg';
import ecPlan from '../assets/media/projects/econest/masterplan.jpg';

import dsPosterWide from '../assets/media/projects/destature/poster-wide.jpg';
import dsPosterTall from '../assets/media/projects/destature/poster-tall.jpg';
import dsFront from '../assets/media/projects/destature/front.jpg';
import dsAerial from '../assets/media/projects/destature/aerial.jpg';
import dsEvening from '../assets/media/projects/destature/evening.jpg';
import dsStreet from '../assets/media/projects/destature/street.jpg';
import dsDusk from '../assets/media/projects/destature/dusk.jpg';
import dsClub from '../assets/media/projects/destature/clubhouse.jpg';
import dsClubFront from '../assets/media/projects/destature/club-front.jpg';
import dsAerial2 from '../assets/media/projects/destature/aerial-2.jpg';
import dsTowers from '../assets/media/projects/destature/towers.jpg';
import dsPlan from '../assets/media/projects/destature/masterplan.jpg';

import anPosterWide from '../assets/media/projects/anu-50-west/poster-wide.jpg';
import anPosterTall from '../assets/media/projects/anu-50-west/poster-tall.jpg';
import anBlock from '../assets/media/projects/anu-50-west/block.jpg';
import anArrival from '../assets/media/projects/anu-50-west/arrival.jpg';
import anAerial from '../assets/media/projects/anu-50-west/aerial.jpg';
import anGarden from '../assets/media/projects/anu-50-west/garden.jpg';
import anLandscape from '../assets/media/projects/anu-50-west/landscape.jpg';
import anTower from '../assets/media/projects/anu-50-west/details/tower.jpg';
import anHall from '../assets/media/projects/anu-50-west/hall.jpg';
import anGym from '../assets/media/projects/anu-50-west/gym.jpg';
import anPlan from '../assets/media/projects/anu-50-west/masterplan.jpg';

export const extraProjects: Project[] = [
  {
    slug: 'econest',
    film: '/media/films/econest-hero',
    visitFilm: '/media/films/econest-visit',
    name: 'Econest',
    place: 'Kompally',
    status: 'Ready to move',
    rera: 'P02200003576',
    accent: '#c9c08f',
    specs: [['Status', 'Ready to move, OC received'], ['Location', 'Gundlapochampally, Kompally'], ['Land', '5 acres, about 60% open'], ['Blocks', '5, cellar + stilt + 10 floors'], ['Homes', '410'], ['Layouts', '2 and 3 BHK'], ['Sizes', '1,160 – 2,165 sq ft'], ['Approval', 'HMDA'], ['RERA', 'P02200003576']],
    posterWide: ecPosterWide,
    posterTall: ecPosterTall,
    statement: 'Five blocks on five acres opposite the Apparel Export Park, with about sixty per cent of the land left to lawns, courts and <em>open sky.</em>',
    stats: [
      { n: '5', label: 'Acres' },
      { n: '5', label: 'Blocks' },
      { n: '10', label: 'Floors' },
      { n: '410', label: 'Homes' },
    ],
    gallery: [
      { img: ecAerial, title: 'From above', alt: 'Econest from above, five blocks among trees' },
      { img: ecEntrance, title: 'Arrival', alt: 'The Econest entrance from the road' },
      { img: ecDusk, title: 'Evening', alt: 'Econest blocks lit up at dusk' },
      { img: ecBlocks, title: 'The blocks', alt: 'Econest blocks seen across the lawn' },
      { img: ecAerialRoad, title: 'Courts and lawns', alt: 'Econest from above, with the courts beside the blocks' },
    ],
    feature: {
      label: 'The clubhouse',
      title: 'Twenty thousand sq ft, <em>for everyday life.</em>',
      main: ecClub,
      small: ecGarden,
      alt: ['The Econest clubhouse', 'The garden at Econest in the evening'],
      highs: [{ big: '20,000 sq ft', text: 'Clubhouse' }, { big: 'Spa & salon', text: 'Inside, with a restaurant and a supermarket' }, { big: '60%', text: 'Of the land left open' }],
    },
    homes: [
      { type: '2 BHK', area: '1,160 – 1,305', note: 'Vaastu-compliant layouts' },
      { type: '3 BHK', area: '1,425 – 2,165', note: 'Vaastu-compliant layouts' },
    ],
    offer: 'No GST. Occupancy certificate received*',
    amenities: [
      { group: 'Clubhouse', img: ecClub, items: ['Grand entrance lounge', 'Swimming pool', 'Gym', 'Spa', 'Badminton court', 'Indoor games', 'Yoga and meditation room', 'Work-from-home space', 'Library', 'Multipurpose hall', 'Restaurant', 'Supermarket', 'Salon', 'Day care', 'Guest rooms', 'Sitting lounges'] },
      { group: 'Sport', img: ecAerialRoad, items: ['Basketball court', 'Tennis court', 'Multipurpose play court', 'Open fitness centre', 'Jogging track'] },
      { group: 'Gardens', img: ecGarden, items: ['Party lawn', 'Tree court with seating', 'U-shaped trellis', 'Designer pergolas', 'Seating view gallery', 'Lawns'] },
      { group: 'Children', img: ecAerial, items: ['Children’s play area', 'Tot-lots'] },
    ],
    plan: { img: ecPlan, note: 'Five blocks around green courtyards, with the courts and party lawn along the western edge.' },
  },
  {
    slug: 'destature',
    film: '/media/films/destature-hero',
    visitFilm: '/media/films/destature-visit',
    name: 'De Stature',
    place: 'Bahadurpally',
    status: 'Ready to move',
    rera: 'P02200002514',
    accent: '#c4b6e0',
    specs: [['Status', 'Ready to move, OC received'], ['Location', 'Bahadurpally, Bachupally–Kompally Road'], ['Land', '5 acres, about 57% open'], ['Blocks', '6, cellar + stilt + 8 floors'], ['Homes', '416'], ['Layouts', '2 and 3 BHK'], ['Sizes', '1,145 – 2,085 sq ft'], ['Approval', 'HMDA'], ['RERA', 'P02200002514']],
    posterWide: dsPosterWide,
    posterTall: dsPosterTall,
    statement: 'Six blocks on five acres along the Bachupally–Kompally Road, built around a tree courtyard, with more than half the land <em>left open.</em>',
    stats: [
      { n: '5', label: 'Acres' },
      { n: '6', label: 'Blocks' },
      { n: '416', label: 'Homes' },
      { n: '57', suffix: '%', label: 'Open space' },
    ],
    gallery: [
      { img: dsFront, title: 'The blocks', alt: 'De Stature blocks seen from the main road' },
      { img: dsClubFront, title: 'Arrival', alt: 'The De Stature entrance and clubhouse' },
      { img: dsStreet, title: 'From the road', alt: 'De Stature from the main road' },
      { img: dsDusk, title: 'Evening', alt: 'De Stature at dusk' },
      { img: dsAerial, title: 'From above', alt: 'De Stature from above, beside the main road' },
    ],
    feature: {
      label: 'The clubhouse',
      title: 'A private clubhouse <em>for 416 families.</em>',
      main: dsClub,
      small: dsEvening,
      alt: ['The De Stature clubhouse', 'De Stature exterior'],
      highs: [{ big: 'Tennis court', text: 'With a multi-use play court and a cricket pitch' }, { big: 'Yoga', text: 'A dedicated yoga and meditation hall' }, { big: '57%', text: 'Of the five acres left open' }],
    },
    homes: [
      { type: '2 BHK', area: 'From 1,145', note: 'East and west facing' },
      { type: '3 BHK', area: '1,515 – 2,085', note: 'East, west and north facing' },
    ],
    amenities: [
      { group: 'Clubhouse', img: dsClub, items: ['Grand entrance lounge', 'Swimming pool', 'Gym', 'Indoor games', 'Yoga and meditation room', 'Work-from-home stations', 'Conference room', 'Library', 'Multipurpose hall', 'Restaurant', 'Supermarket', 'Clinic', 'Salon', 'Guest rooms'] },
      { group: 'Sport', img: dsAerial2, items: ['Tennis court', 'Cricket pitch', 'Multi-use play court', 'Jogging track'] },
      { group: 'Gardens', img: dsTowers, items: ['Linear water feature with sculptures', 'Landscape plaza', 'Deck under pergola', 'Tree courtyard', 'Lawns', 'Elders’ seating zones'] },
      { group: 'Children', img: dsAerial, items: ['Children’s play area', 'Kids’ pool'] },
    ],
    plan: { img: dsPlan, note: 'Six blocks around a tree courtyard, with the pool, courts and lawns inside the gates.' },
  },
  {
    slug: 'anu-50-west',
    name: 'Anu 50 West',
    place: 'Kondapur',
    status: 'New launch',
    rera: 'P02400010804',
    accent: '#e2c49f',
    specs: [['Status', 'New launch'], ['Location', 'Kondapur, Hyderabad'], ['Building', '1 block, 10 floors'], ['Homes', '48'], ['Layouts', '3 BHK only'], ['Sizes', '1,820 – 2,375 sq ft'], ['Budget', '₹1.5 – 2.5 Cr'], ['Completion', 'February 2031 (RERA)'], ['RERA', 'P02400010804']],
    posterWide: anPosterWide,
    posterTall: anPosterTall,
    statement: 'Forty-eight three-bedroom homes in a single ten-floor block in Kondapur. Few neighbours, <em>more room.</em>',
    stats: [
      { n: '48', label: 'Homes' },
      { n: '10', label: 'Floors' },
      { n: '1', label: 'Block' },
      { n: '3', suffix: ' BHK', label: 'Configuration' },
    ],
    gallery: [
      { img: anBlock, title: 'The block', alt: 'Anu 50 West seen from the road' },
      { img: anArrival, title: 'Arrival', alt: 'The Anu 50 West entrance' },
      { img: anAerial, title: 'From above', alt: 'Anu 50 West from above, beside the main road' },
      { img: anGarden, title: 'Garden', alt: 'The garden and play area at Anu 50 West' },
      { img: anLandscape, title: 'Landscape', alt: 'The landscaped courts at Anu 50 West, from above' },
    ],
    feature: {
      label: 'The building',
      title: 'Forty-eight homes. <em>One quiet block.</em>',
      main: anTower,
      small: anGym,
      alt: ['Anu 50 West from the road', 'The gym'],
      highs: [{ big: '48', text: 'Homes in a single block' }, { big: '10', text: 'Floors, 3 BHK only' }, { big: 'Banquet hall', text: 'With a gym and a multipurpose hall' }],
    },
    homes: [
      { type: '3 BHK', area: '1,820 – 2,375', note: 'All 48 homes are three-bedroom' },
    ],
    price: '₹1.5 Cr',
    amenities: [
      { group: 'Clubhouse', img: anHall, items: ['Reception and lounge', 'Multipurpose hall', 'Gym', 'Indoor games'] },
      { group: 'Fitness', img: anGym, items: ['Gym', 'Basketball court'] },
      { group: 'Outdoors', img: anLandscape, items: ['Lawn', 'Water body with jets', 'Raised wooden deck'] },
      { group: 'Children', img: anGarden, items: ['Children’s play area'] },
    ],
    plan: { img: anPlan, note: 'The stilt level: parking, a lawn with a water body, a children’s play area and a basketball court.' },
  },
];
