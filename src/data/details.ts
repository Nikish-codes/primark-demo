/**
 * Project details as Primark publishes them on primarkprojects.in and in the project brochures (read November 2026):
 * location highlights, specifications, floor plans and unit tables, the full gallery, amenity pictures, brochure and map.
 * Wording is Primark's, lightly shortened.
 */
import type { ImageMetadata } from 'astro';

const img = (m: Record<string, { default: ImageMetadata }>) =>
  Object.fromEntries(Object.entries(m).map(([k, v]) => [k.split('/').pop()!.replace(/\.\w+$/, ''), v.default]));
const IN = img(import.meta.glob('../assets/media/projects/inspira/{details/*,*}.{jpg,webp}', { eager: true }));
const NW = img(import.meta.glob('../assets/media/projects/northwave/{details/*,*}.{jpg,webp}', { eager: true }));
const EC = img(import.meta.glob('../assets/media/projects/econest/{details/*,*}.{jpg,webp}', { eager: true }));
const DS = img(import.meta.glob('../assets/media/projects/destature/{details/*,*}.{jpg,webp}', { eager: true }));
const AN = img(import.meta.glob('../assets/media/projects/anu-50-west/{details/*,*}.{jpg,webp}', { eager: true }));

export interface Details {
  location: { group: string; items: { place: string; time?: string }[] }[];
  specs: { group: string; items: string[] }[];
  plans: { title: string; note?: string; img: ImageMetadata }[];
  units?: { flat: string; facing: string; type: string; carpet: string; saleable: string; block?: string }[];
  gallery: { img: ImageMetadata; title: string }[];
  amenities: { group: string; img: ImageMetadata; items: string[] }[];
  plansNote?: string;
  trust?: string;
  brochure?: string;
  map: string;
  address?: string;
}

/** Specifications shared word-for-word by Primark's Bahadurpally and Kompally projects. */
const commonSpecs = (opts: { flooring: string; lift: string; kitchenExtra?: string }) => [
  { group: 'Structure', items: ['RCC frame designed to Bureau of Indian Standards, with provision for earthquake force and the bearing capacity of the soil.', 'Machine-made cement solid bricks: 9″ external walls, 4.5″ internal walls.'] },
  { group: 'Doors and windows', items: ['Main door: teak wood frame and shutter, polished, with designer hardware.', 'Internal doors: teak wood frame with moulded shutter.', 'UPVC sliding windows with glass, MS safety grills and mosquito mesh.', 'Balcony and staircase railings in mild steel with enamel finish.'] },
  { group: 'Flooring', items: [opts.flooring, 'Bathrooms and utilities: anti-skid vitrified tiles.', 'Corridors: vitrified tiles. Staircase: Kota or Tandur stone.'] },
  { group: 'Walls and paint', items: ['Inside: smooth putty finish with two coats of premium acrylic emulsion over primer.', 'Outside: textured finish with two coats of exterior emulsion over primer.', 'Ceramic tile dado: 2′ above the kitchen platform, 7′ in bathrooms, 3′ in utilities.'] },
  { group: 'Kitchen and bath', items: ['Granite platform with stainless steel sink.', 'Separate municipal tap along with bore-well water.', 'Provision for water purifier, exhaust fan and chimney; washing machine and dishwasher in the utility.', 'Wall-mounted WCs, single-lever diverter with shower; CP and sanitary fittings of reputed make.'] },
  { group: 'Electrical', items: ['Premium modular switches with BIS-certified cables.', 'AC power points in drawing, living and all bedrooms.', 'Three-phase supply for each flat with its own meter board.', 'Cable TV, telephone and wired internet points in the master bedroom and drawing room.'] },
  { group: 'Services', items: [opts.lift, '100% DG power backup, except ACs and geysers.', 'Piped gas from a central gas bank to every kitchen, with meters.', 'Water softening and purification plant; sewage treatment plant, treated water reused for gardens and flushing.', 'Fire systems as per fire department norms. Car wash point in the cellar.'] },
];

export const details: Record<string, Details> = {
  inspira: {
    location: [
      { group: 'Work', items: [{ place: 'HITEC City', time: '15 min' }, { place: 'Raheja IT Park', time: '20 min' }, { place: 'Gachibowli', time: '25 min' }, { place: 'Financial District', time: '30 min' }] },
      { group: 'Schools and colleges', items: [{ place: 'Gokaraju Rangaraju College', time: '5 min' }, { place: 'Kennedy Global School', time: '10 min' }, { place: 'Silver Oaks International School', time: '10 min' }, { place: 'Mamata Medical College', time: '10 min' }, { place: 'Creek International School', time: '15 min' }, { place: 'Oakridge', time: '20 min' }, { place: 'Delhi Public School', time: '20 min' }] },
      { group: 'Shopping', items: [{ place: 'GSM Mall', time: '10 min' }, { place: 'Manjeera Mall', time: '15 min' }, { place: 'Nexus Mall', time: '16 min' }, { place: 'AMB Mall', time: '20 min' }, { place: 'IKEA', time: '20 min' }] },
      { group: 'Hospitals', items: [{ place: 'Srikara Hospital', time: '5 min' }, { place: 'Mamata Hospitals', time: '10 min' }, { place: 'SLG Hospital', time: '10 min' }, { place: 'KIMS', time: '10 min' }, { place: 'Rainbow Children’s Hospital', time: '15 min' }] },
      { group: 'Getting around', items: [{ place: 'DMart', time: '2 min' }, { place: 'Miyapur Cross Roads', time: '5 min' }, { place: 'Miyapur Metro Station', time: '5 min' }, { place: 'Lingampally Railway Station', time: '15 min' }, { place: 'Outer Ring Road', time: '20 min' }] },
    ],
    specs: [
      { group: 'Structure', items: ['RCC framed structure designed to BIS seismic standards.', 'Solid brickwork in non-structural areas.'] },
      { group: 'Doors and windows', items: ['Main door: teak wood frame, teak veneer flush shutter, reputed hardware.', 'Internal doors: hardwood frame, teak veneer flush shutter.', 'UPVC sliding doors and windows with provision for mosquito mesh.'] },
      { group: 'Flooring', items: ['800 × 1600 mm vitrified tiles in drawing, dining, living, bedrooms and kitchen.', 'Anti-skid vitrified tiles in balconies, bathrooms and utilities.', 'Vitrified tiles in corridors and lift lobbies; natural stone or granite on stairs.'] },
      { group: 'Walls and paint', items: ['Inside: smooth punning with acrylic emulsion paint.', 'Outside: textured finish with two coats of exterior emulsion and architectural features.'] },
      { group: 'Kitchen and bath', items: ['Kitchen dado of glazed vitrified tiles 3′ above the platform (granite platform and sink at extra cost).', 'Washbasin and EWC with flush valve in each toilet; single-lever wall mixer with shower; chrome-plated faucets.', 'Provision for geysers in all bathrooms.'] },
      { group: 'Electrical', items: ['Concealed wiring with modular switches of reputed make.', 'Points for chimney, hob, refrigerator, microwave, mixer and water purifier; split-AC points in all bedrooms and living areas.', 'Three-phase supply with individual prepaid meters; MCBs on every board.', 'Cable TV in living and all bedrooms; internet in living and master bedroom.'] },
      { group: 'Services', items: ['High-speed V3F passenger lifts with emergency rescue devices.', '100% DG backup with acoustic enclosure and automatic mains failover.', 'Piped LPG/PNG.', 'Water softening plant; sewage treatment plant, treated water for gardens and flushing.', 'Fire alarms and automatic sprinklers.'] },
      { group: 'Security', items: ['Round-the-clock security and surveillance.', 'Boom barriers with automated RFID access.', 'Cameras at the main gate, tower entrances and common areas.'] },
    ],
    plans: [{ title: 'Typical floor plan', note: 'Blocks A, B, C and D, with the area statement and key plan', img: IN['plan-typical'] }],
    gallery: [
      { img: IN['aerial'], title: 'From above' },
      { img: IN['entrance-hq'], title: 'Arrival' },
      { img: IN['clubhouse'], title: 'The nine-storey clubhouse' },
      { img: IN['inspira-central'], title: 'Inspira Central' },
      { img: IN['central-walk'], title: 'The garden walk' },
      { img: IN['garden'], title: 'Gardens' },
      { img: IN['sport'], title: 'Basketball court' },
      { img: IN['play-court'], title: 'Play court' },
      { img: IN['skating-rink'], title: 'Skating rink' },
      { img: IN['towers'], title: 'The towers' },
    ],
    amenities: [
      { group: 'Clubhouse', img: IN['clubhouse'], items: ['Grand entrance and waiting lobby', 'Rooftop infinity pool', 'Gym', 'Spa', 'Yoga', 'Mini theatre', 'Indoor games', 'Co-working and training room', 'Multipurpose halls', 'Guest rooms', 'Senior citizens’ lounge', 'Nursery', 'Supermarket', 'Cafeteria'] },
      { group: 'Sport', img: IN['sport'], items: ['Half basketball court', 'Multipurpose court', 'Volleyball court', 'Cricket practice net', 'Play court', 'Cycling track', 'Fitness station', 'Yoga lawn and deck'] },
      { group: 'Gardens', img: IN['garden'], items: ['Central plaza', 'Central linear water body with sculpture', 'Party lawn', 'Stage and amphitheatre', 'Raised deck', 'Seating deck with covered structure', 'Pedestrian pathways'] },
      { group: 'Children', img: IN['skating-rink'], items: ['Children’s play area', 'Skating rink', 'Kids’ seating area'] },
    ],
    trust: 'Project financed by Bajaj Housing Finance Ltd',
    brochure: '/brochures/inspira.pdf',
    map: '17.5027306,78.3622242',
    address: 'Opposite DMart, Miyapur, Hyderabad',
  },

  northwave: {
    location: [
      { group: 'Schools and colleges', items: [{ place: 'Malla Reddy University', time: '7 min' }, { place: 'Mahindra University', time: '8 min' }, { place: 'DRS International School', time: '12 min' }, { place: 'Oakridge International School', time: '15 min' }, { place: 'Delhi Public School', time: '15 min' }, { place: 'Silver Oaks International School', time: '20 min' }, { place: 'CMR Engineering College', time: '25 min' }] },
      { group: 'Work', items: [{ place: 'Mahindra Satyam Tech Park', time: '8 min' }, { place: 'Apparel Export Park', time: '13 min' }, { place: 'Granules India', time: '13 min' }, { place: 'IT Park, Kandlakoya', time: '25 min' }, { place: 'HITEC City', time: '40 min' }, { place: 'Raheja Mindspace', time: '44 min' }] },
      { group: 'Hospitals', items: [{ place: 'Malla Reddy Narayana Multispeciality', time: '8 min' }, { place: 'Surekha Hospital', time: '15 min' }, { place: 'Safe Super Speciality', time: '21 min' }, { place: 'Mamata Medical College and Hospital', time: '22 min' }, { place: 'SLG Hospitals', time: '25 min' }] },
      { group: 'Getting around', items: [{ place: 'Medak–Narsapur Road', time: '12 min' }, { place: 'Outer Ring Road, exit 5', time: '15 min' }, { place: 'National Highway 44', time: '15 min' }, { place: 'Gundlapochampally Railway Station', time: '17 min' }] },
    ],
    specs: commonSpecs({ flooring: '600 × 1200 mm vitrified tiles in drawing, dining, living, kitchen and all bedrooms.', lift: 'High-speed automatic V3F lifts and a service lift in each tower; granite and vitrified lift cladding.' }),
    plans: [
      { title: 'Blocks A, B, D, E, I and K', note: 'Typical floor plan with key plan', img: NW['plan-blocks-a'] },
      { title: 'Blocks C, F, G, H, J, L, M and N', note: 'Typical floor plan with key plan', img: NW['plan-blocks-c'] },
    ],
    units: [
      ...[['1', 'East', '3 BHK', '1,157', '1,720'], ['2', 'East', '2 BHK', '854', '1,295'], ['3', 'East', '2 BHK', '847', '1,300'], ['4', 'East', '3 BHK', '1,057', '1,585'], ['5', 'West', '3 BHK', '1,057', '1,585'], ['6', 'West', '2 BHK', '847', '1,295'], ['7', 'West', '3 BHK', '1,157', '1,720']]
        .map(([flat, facing, type, carpet, saleable]) => ({ block: 'A, B, D, E, I, K', flat, facing, type, carpet, saleable })),
      ...[['1', 'East', '3 BHK', '1,168', '1,810'], ['2', 'East', '2 BHK', '854', '1,295'], ['3', 'East', '2 BHK', '854', '1,295'], ['4', 'East', '2 BHK', '854', '1,295'], ['5', 'East', '2.5 BHK', '1,020', '1,540'], ['6', 'West', '3 BHK', '1,221', '1,810'], ['7', 'West', '2 BHK', '849', '1,295'], ['8', 'West', '2 BHK', '849', '1,295'], ['9', 'West', '2.5 BHK', '971', '1,465']]
        .map(([flat, facing, type, carpet, saleable]) => ({ block: 'C, F, G, H, J, L, M, N', flat, facing, type, carpet, saleable })),
    ],
    gallery: [
      { img: NW['aerial'], title: '13.5 acres' },
      { img: NW['entrance'], title: 'Arrival' },
      { img: NW['club-ivory'], title: 'Club Ivory' },
      { img: NW['club-ryse'], title: 'Club Ryse' },
      { img: NW['street'], title: 'Tree-lined streets' },
      { img: NW['views'], title: 'Open views' },
      { img: NW['play-area'], title: 'Children’s play area' },
      { img: NW['sports-field'], title: 'Multi-use play court' },
      { img: NW['cricket'], title: 'Cricket practice pitch' },
      { img: NW['garden-walk'], title: 'Garden walk' },
      { img: NW['pet-park'], title: 'Pet park' },
      { img: NW['kitchen'], title: 'Inside the homes' },
    ],
    amenities: [
      { group: 'Clubhouses', img: NW['club-ryse'], items: ['Swimming pool (Club Ryse terrace)', 'Badminton courts', 'Squash courts', 'Theatres', 'Men’s and women’s gyms and spas', 'Yoga and aerobics halls', 'Library', 'Arcade and indoor games', 'Conference room', 'Eight guest rooms', 'Cafeteria', 'Supermarket', 'Nursery', 'Dispensary'] },
      { group: 'Outdoors', img: NW['sports-field'], items: ['Jogging and walking track', 'Outdoor fitness station', 'Multi-use play court', 'Tennis play court', 'Cricket practice pitch', 'Mini golf', 'Open-air aerobics', 'Yoga under a pergola', 'Rock wall climbing'] },
      { group: 'Gardens', img: NW['garden-walk'], items: ['Aroma garden', 'Herbal garden', 'Butterfly garden with tropical plantation', 'Cascading water feature', 'Cultural plaza', 'BBQ party lawn', 'Tree court and sculpture court', 'Giant garden chess', 'Pet park', 'Temple zone'] },
      { group: 'Children', img: NW['play-area'], items: ['Children’s play area', 'Toddlers’ play area', 'Elevated skywalk with slides', 'Skating rink', 'Splash pad', 'Trampoline garden', 'Kids’ sand pit'] },
    ],
    brochure: '/brochures/northwave.pdf',
    map: 'Primark Northwave, Bahadurpally, Hyderabad',
    address: 'Bahadurpally, Hyderabad',
  },

  econest: {
    location: [
      { group: 'Rail and road', items: [{ place: 'Gundlapochampally MMTS Station', time: '1.5 km' }, { place: 'Outer Ring Road', time: '2.5 km' }, { place: 'NH 7', time: '4 km' }] },
      { group: 'Schools', items: [{ place: 'DRS International School', time: '1 km' }, { place: 'UNICENT Child Centric School', time: '4 km' }, { place: 'Sadhu Vaswani International School', time: '6 km' }, { place: 'Siva Sivani Public School', time: '6 km' }] },
      { group: 'Colleges', items: [{ place: 'Malla Reddy College of Engineering and Technology', time: '1 km' }, { place: 'Narasimha Reddy Engineering College', time: '2 km' }, { place: 'St. Peter’s Engineering College', time: '3 km' }, { place: 'Al Ameena Engineering College', time: '5 km' }] },
      { group: 'Hospitals', items: [{ place: 'Ram Hospitals', time: '5 km' }, { place: 'Narayana Hrudayalaya', time: '6 km' }, { place: 'Balaji Multi Speciality Hospital', time: '7 km' }] },
    ],
    specs: commonSpecs({ flooring: 'Double-charged vitrified tiles in drawing, dining, living, kitchen and all bedrooms; 800 × 800 mm in bathrooms.', lift: 'High-speed automatic V3F lifts and a service lift in each tower; granite and vitrified lift cladding.' }),
    plans: (['a', 'b', 'c', 'd', 'e'] as const).map((b) => ({ title: `Block ${b.toUpperCase()}`, note: 'Typical floor plan and area statement', img: EC[`plan-block-${b}`] })),
    gallery: [
      { img: EC['from-above'], title: 'From above' },
      { img: EC['entrance'], title: 'Arrival' },
      { img: EC['towers'], title: 'Five blocks' },
      { img: EC['clubhouse'], title: 'The 20,000 sq ft clubhouse' },
      { img: EC['basketball'], title: 'Basketball court' },
      { img: EC['play-area'], title: 'Children’s play area' },
      { img: EC['garden'], title: 'Lawns at dusk' },
      { img: EC['towers-side'], title: 'The blocks' },
      { img: EC['dusk'], title: 'Evening' },
    ],
    amenities: [
      { group: 'Clubhouse', img: EC['clubhouse'], items: ['Grand entrance lounge', 'Swimming pool', 'Gym', 'Spa', 'Indoor games zone', 'Yoga and meditation room', 'Work-from-home space', 'Day care', 'Salon', 'Library', 'Multipurpose hall', 'Restaurant', 'Supermarket', 'Guest rooms'] },
      { group: 'Sport', img: EC['basketball'], items: ['Basketball court', 'Tennis court', 'Multipurpose play court', 'Open fitness centre', 'Jogging track', 'Skating rink', 'Practice cricket pitch'] },
      { group: 'Gardens', img: EC['garden'], items: ['Party lawn', 'U-shaped trellis', 'Designer pergolas', 'Tree court with seating', 'Lush green lawns', 'Seating view gallery'] },
      { group: 'Children', img: EC['play-area'], items: ['Children’s play area', 'Tot-lots'] },
    ],
    trust: 'HMDA approved project',
    brochure: '/brochures/econest.pdf',
    map: 'Primark Econest, Gundlapochampally',
    address: 'Sy. No. 509, opposite Apparel Export Park, Gundlapochampally, Kompally 500043',
  },

  destature: {
    location: [
      { group: 'Schools and colleges', items: ['Mahindra University', 'Malla Reddy University', 'Delhi Public School', 'Oakridge International School', 'DRS International School', 'Silver Oaks International School', 'CMR Engineering College'].map((place) => ({ place })) },
      { group: 'Work', items: ['Mahindra Satyam Tech Park', 'Apparel Export Park', 'Kandlakoya IT Park', 'Granules India', 'HITEC City', 'Raheja Mindspace'].map((place) => ({ place })) },
      { group: 'Hospitals', items: ['Malla Reddy Narayana Multispeciality', 'Surekha Hospital', 'Safe Super Speciality', 'SLG Hospitals', 'Mamata Medical College and Hospital'].map((place) => ({ place })) },
      { group: 'Getting around', items: ['Outer Ring Road', 'Rajiv Gandhi International Airport, via ORR', 'Gundlapochampally Railway Station', 'National Highway 44', 'Hyderabad–Narsapur Road'].map((place) => ({ place })) },
    ],
    specs: commonSpecs({ flooring: '600 × 1200 mm vitrified tiles in drawing, dining, living, kitchen and all bedrooms.', lift: 'High-speed automatic KONE lifts with V3F and a service lift in each tower; granite and vitrified lift cladding.' }),
    plans: (['a', 'b', 'd', 'e', 'f'] as const).map((b) => ({ title: `Block ${b.toUpperCase()}`, note: 'Typical floor plan and area statement', img: DS[`plan-block-${b}`] })),
    gallery: [
      { img: DS['from-above'], title: 'From above' },
      { img: DS['front'], title: 'De Stature' },
      { img: DS['clubhouse'], title: 'The clubhouse' },
      { img: DS['fountain-plaza'], title: 'Fountain plaza' },
      { img: DS['water-feature'], title: 'Water feature' },
      { img: DS['tennis-court'], title: 'Tennis court' },
      { img: DS['play-court'], title: 'Multi-use play court' },
      { img: DS['play-area'], title: 'Children’s play area' },
      { img: DS['pergola-walk'], title: 'Pergola walk' },
      { img: DS['tree-court'], title: 'Tree court' },
      { img: DS['garden-path'], title: 'Garden path' },
      { img: DS['arrival-drive'], title: 'Arrival drive' },
    ],
    amenities: [
      { group: 'Clubhouse', img: DS['clubhouse'], items: ['Swimming pool with kids’ pool', 'Gym', 'Yoga and meditation hall', 'Library', 'Elders’ seating zones', 'Car wash'] },
      { group: 'Sport', img: DS['tennis-court'], items: ['Tennis court', 'Multi-use play court', 'Cricket pitch', 'Jogging track'] },
      { group: 'Gardens', img: DS['garden-path'], items: ['Linear water features with sculptures', 'Landscaped plaza', 'Deck under pergola', 'Tree courtyard', 'Lush green lawns'] },
      { group: 'Children', img: DS['play-area'], items: ['Children’s play area', 'Kids’ pool'] },
    ],
    plansNote: 'Block C plans are available on request.',
    trust: 'CREDAI member · HMDA approved · Project financed by Bajaj Housing Finance Ltd',
    brochure: '/brochures/destature.pdf',
    map: 'Primark De Stature, Bahadurpally, Hyderabad',
    address: 'Sy. No. 188 and 189, Bachupally–Kompally Main Road, Bahadurpally 500043',
  },

  'anu-50-west': {
    location: [
      { group: 'Schools and colleges', items: [{ place: 'University of Hyderabad', time: '5 min' }, { place: 'Arbor International School', time: '5 min' }, { place: 'Narayana Junior College', time: '6 min' }, { place: 'CHIREC International School', time: '8 min' }, { place: 'IIIT Hyderabad', time: '9 min' }] },
      { group: 'Shopping', items: [{ place: 'Sarath City Capital Mall', time: '10 min' }, { place: 'Atrium Mall', time: '13 min' }, { place: 'Prism Mall', time: '13 min' }, { place: 'IKEA Hyderabad', time: '19 min' }, { place: 'Inorbit Mall', time: '22 min' }] },
      { group: 'Hospitals', items: [{ place: 'Sri Sri Holistic Hospital', time: '2 min' }, { place: 'Apollo Spectra, Kondapur', time: '16 min' }, { place: 'KIMS Kondapur', time: '16 min' }, { place: 'AIG Hospitals', time: '23 min' }] },
    ],
    specs: [
      { group: 'Structure', items: ['RCC frame to Bureau of Indian Standards, designed for wind and seismic loads.'] },
      { group: 'Doors and windows', items: ['Main door: teak wood frame with veneered flush shutter and premium hardware.', 'Internal doors: hardwood frame with laminated shutter.', 'UPVC windows with mosquito mesh and safety grills where required.'] },
      { group: 'Flooring', items: ['Premium vitrified tiles in living, dining, kitchen and bedrooms.', 'Anti-skid tiles in toilets and utilities.', 'Ceramic tile dado: 7′ in bathrooms, 3′ in utilities.'] },
      { group: 'Walls and paint', items: ['Inside: smooth putty finish with premium acrylic emulsion.', 'Outside: textured finish with two coats of exterior emulsion over primer.'] },
      { group: 'Kitchen and bath', items: ['Provision for water purifier, exhaust fan and chimney.', 'Provision for washing machine and dishwasher.', 'Wall-mounted WCs, health faucets and geyser points.'] },
      { group: 'Electrical', items: ['Premium modular switches, concealed copper wiring with certified cables.', 'Power points for ACs and appliances.', 'MCBs with earth-leakage protection.', 'Cable and wired internet in master bedroom and drawing room.'] },
      { group: 'Services', items: ['High-speed automatic V3F lifts with granite and vitrified cladding.', '100% DG backup for all lights and fans in flats and common areas.', 'Piped gas from a central gas bank, with meters.', 'Sewage treatment plant; treated water for gardens and flushing.'] },
    ],
    plans: [
      { title: 'Typical floor, 2nd to 10th', note: 'Five 3 BHK homes per floor', img: AN['plan-typical'] },
      { title: 'Amenity floor', note: 'Reception and lounge, gym, indoor games, multipurpose hall', img: AN['plan-amenity-floor'] },
      { title: 'Stilt floor and grounds', note: 'Entrance plaza, half basketball court, play area, party lawn', img: AN['plan-stilt'] },
    ],
    units: [['01', 'North', '1,029', '2,285'], ['02', 'East', '1,123', '1,820'], ['03', 'East', '1,188', '1,905'], ['04', 'East', '1,266', '2,375'], ['05', 'West', '1,183', '2,280']]
      .map(([flat, facing, carpet, saleable]) => ({ flat, facing, type: '3 BHK', carpet, saleable })),
    gallery: [
      { img: AN['tower'], title: 'Anu 50 West' },
      { img: AN['arrival'], title: 'Arrival' },
      { img: AN['from-above'], title: 'From above' },
      { img: AN['street-view'], title: 'From the road' },
      { img: AN['landscape'], title: 'The grounds' },
      { img: AN['play-lawn'], title: 'Play lawn' },
      { img: AN['banquet-hall'], title: 'Banquet hall' },
      { img: AN['gym'], title: 'Gym' },
      { img: AN['indoor-games'], title: 'Indoor games' },
    ],
    amenities: [
      { group: 'Clubhouse', img: AN['banquet-hall'], items: ['Reception and lounge', 'Banquet hall', 'Multipurpose hall'] },
      { group: 'Fitness', img: AN['gym'], items: ['Gym', 'Half basketball court'] },
      { group: 'Outdoors', img: AN['landscape'], items: ['Party lawn', 'Entrance water feature', 'Raised deck under pergola', 'Seating ledge'] },
      { group: 'Children', img: AN['play-lawn'], items: ['Children’s play area', 'Indoor games'] },
    ],
    map: '17.461890183438072,78.33994947516659',
    address: 'Opposite Kalajyothi Office, Sai Pruthvi Enclave, Kondapur 500084',
  },
};
