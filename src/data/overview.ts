/**
 * The overview band on each project page: one sentence with the key facts in bold, and five numbers with icons.
 * Figures are the same ones the project data and Primark's brochures give.
 */
export type OvIconName = 'land' | 'towers' | 'floors' | 'homes' | 'club' | 'open' | 'stars' | 'bed' | 'area';
export interface Overview { text: string; cards: { icon: OvIconName; n: string; suffix?: string; label: string }[] }

export const overview: Record<string, Overview> = {
  inspira: {
    text: 'A thoughtfully designed <strong><span class="nw">high-rise</span> community</strong> of <strong>884 2 &amp; 3 BHK homes</strong> in the <strong>heart of Miyapur</strong>.',
    cards: [
      { icon: 'land', n: '6', label: 'Acres' },
      { icon: 'towers', n: '4', label: 'Towers' },
      { icon: 'floors', n: '17', label: 'Floors' },
      { icon: 'homes', n: '884', label: 'Homes' },
      { icon: 'club', n: '9', label: 'Storey clubhouse' },
    ],
  },
  northwave: {
    text: 'A gated community of <strong>1,026 homes</strong> across <strong>14 blocks</strong> on <strong>13.5 acres</strong> in Bahadurpally, with <strong>2, 2.5 &amp; 3 BHK</strong> layouts.',
    cards: [
      { icon: 'land', n: '13.5', label: 'Acres' },
      { icon: 'towers', n: '14', label: 'Blocks' },
      { icon: 'homes', n: '1026', label: 'Homes' },
      { icon: 'club', n: '2', label: 'Clubhouses' },
      { icon: 'stars', n: '100', suffix: '+', label: 'Amenities' },
    ],
  },
  econest: {
    text: 'A <strong>ready-to-move</strong> community of <strong>410 2 &amp; 3 BHK homes</strong> on <strong>5 acres</strong> in Kompally, with about <strong>60% open space</strong>.',
    cards: [
      { icon: 'land', n: '5', label: 'Acres' },
      { icon: 'towers', n: '5', label: 'Blocks' },
      { icon: 'floors', n: '10', label: 'Floors' },
      { icon: 'homes', n: '410', label: 'Homes' },
      { icon: 'open', n: '60', suffix: '%', label: 'Open space' },
    ],
  },
  destature: {
    text: 'A <strong>ready-to-move</strong> community of <strong>416 2 &amp; 3 BHK homes</strong> on <strong>5 acres</strong>, on the <strong>Bachupally–Kompally Road</strong>.',
    cards: [
      { icon: 'land', n: '5', label: 'Acres' },
      { icon: 'towers', n: '6', label: 'Blocks' },
      { icon: 'floors', n: '8', label: 'Floors' },
      { icon: 'homes', n: '416', label: 'Homes' },
      { icon: 'open', n: '57', suffix: '%', label: 'Open space' },
    ],
  },
  'anu-50-west': {
    text: 'A boutique block of just <strong>48 three-bedroom homes</strong> in <strong>Kondapur</strong>, from <strong>1,820 to 2,375 sq ft</strong>.',
    cards: [
      { icon: 'towers', n: '1', label: 'Block' },
      { icon: 'floors', n: '10', label: 'Floors' },
      { icon: 'homes', n: '48', label: 'Homes' },
      { icon: 'bed', n: '3', suffix: ' BHK', label: 'Homes only' },
      { icon: 'area', n: '2375', label: 'Sq ft, largest home' },
    ],
  },
};
