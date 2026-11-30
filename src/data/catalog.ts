/**
 * Every Primark project grouped the way buyers look for them: ongoing, ready to move, completed, upcoming.
 * Current communities come from all.ts; the completed list is from Primark's own Projects page (20 buildings, 2011–2020).
 */
import type { ImageMetadata } from 'astro';
import { allProjects, type Project } from './all';

const photos = Object.fromEntries(Object.entries(import.meta.glob<{ default: ImageMetadata }>('../assets/media/delivered/*.jpg', { eager: true }))
  .map(([k, v]) => [k.split('/').pop()!.replace('.jpg', ''), v.default]));

export type GroupKey = 'ongoing' | 'ready' | 'completed' | 'upcoming';

export const groupOf = (p: Project): GroupKey => (p.status === 'Ready to move' ? 'ready' : 'ongoing');

const order = ['northwave', 'anu-50-west', 'inspira', 'econest', 'destature'];
export const current = [...allProjects].sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
export const ongoing = current.filter((p) => groupOf(p) === 'ongoing');
export const ready = current.filter((p) => groupOf(p) === 'ready');

export const spec = (p: Project, key: string) => p.specs.find(([k]) => k === key)?.[1];
export const homes = (p: Project) => p.stats.find((s) => s.label === 'Homes')?.n;

export interface Delivered { name: string; place: string; city: 'Hyderabad' | 'Tirupati' | 'Vijayawada'; sqft: number; done: string; year: number; photo?: ImageMetadata }
export const delivered: Delivered[] = [
  { photo: photos['cygnus'], name: 'Primark’s Cygnus', place: 'Gopanapally', city: 'Hyderabad', sqft: 92100, done: 'May 2020', year: 2020 },
  { photo: photos['sukriti'], name: 'Primark’s Sukriti', place: 'Miyapur', city: 'Hyderabad', sqft: 20000, done: 'Mar 2020', year: 2020 },
  { photo: photos['prasad_abode'], name: 'Primark’s Sree Prasad Abode', place: 'Kondapur', city: 'Hyderabad', sqft: 20000, done: 'Nov 2019', year: 2019 },
  { photo: photos['enclave'], name: 'Primark’s Essar Enclave', place: 'Tirupati', city: 'Tirupati', sqft: 22800, done: 'Mar 2019', year: 2019 },
  { photo: photos['sarovar'], name: 'Primark’s Sarovar', place: 'Tirupati', city: 'Tirupati', sqft: 26300, done: 'Nov 2018', year: 2018 },
  { photo: photos['dhriti'], name: 'Primark’s Dhriti', place: 'Kondapur', city: 'Hyderabad', sqft: 28975, done: 'Nov 2018', year: 2018 },
  { name: 'Primark’s Sreenidhi', place: 'Kondapur', city: 'Hyderabad', sqft: 23500, done: 'Nov 2018', year: 2018 },
  { photo: photos['elite_heights'], name: 'Primark Elite Residency', place: 'LIC Colony', city: 'Vijayawada', sqft: 48000, done: 'Jun 2017', year: 2017 },
  { photo: photos['lakeview'], name: 'Primark’s Lakeview', place: 'Mangalam Road', city: 'Tirupati', sqft: 82000, done: 'Mar 2017', year: 2017 },
  { photo: photos['highview'], name: 'Primark’s Highview', place: 'Manikonda', city: 'Hyderabad', sqft: 42000, done: 'Feb 2015', year: 2015 },
  { photo: photos['sri_sai_residency'], name: 'Sri Sai Residency', place: 'Raghavendra Nagar, Kondapur', city: 'Hyderabad', sqft: 14000, done: 'Jun 2014', year: 2014 },
  { photo: photos['sai_krishna'], name: 'Sai Krishna', place: 'Raghavendra Nagar, Kondapur', city: 'Hyderabad', sqft: 15000, done: 'May 2014', year: 2014 },
  { photo: photos['pride'], name: 'Primark Pride', place: 'Jagruthi Layout, Kondapur', city: 'Hyderabad', sqft: 30000, done: 'Jul 2013', year: 2013 },
  { photo: photos['suguna_residency'], name: 'Suguna Residency', place: 'Raghavendra Nagar, Kondapur', city: 'Hyderabad', sqft: 15000, done: 'May 2013', year: 2013 },
  { photo: photos['prabhakar_residency'], name: 'Prabhakar Residency', place: 'Raghavendra Nagar, Kondapur', city: 'Hyderabad', sqft: 15000, done: 'Apr 2013', year: 2013 },
  { photo: photos['raghavendra_nilayam'], name: 'Raghavendra Nilayam', place: 'Raghavendra Nagar, Kondapur', city: 'Hyderabad', sqft: 17800, done: 'Apr 2013', year: 2013 },
  { name: 'Sri Sai Residency', place: 'DCL Layout, Kondapur', city: 'Hyderabad', sqft: 16000, done: 'Apr 2013', year: 2013 },
  { photo: photos['shiva_bharani'], name: 'Shiva’s Bharani', place: 'Raghavendra Nagar, Kondapur', city: 'Hyderabad', sqft: 17500, done: 'Feb 2012', year: 2012 },
  { photo: photos['chandrama'], name: 'Chandrama Residency', place: 'Golden Tulip Estates, Kondapur', city: 'Hyderabad', sqft: 11500, done: 'Feb 2012', year: 2012 },
  { photo: photos['anitha_ashwini'], name: 'Anitha’s Aswini', place: 'Raghavendra Nagar, Kondapur', city: 'Hyderabad', sqft: 15000, done: 'Mar 2011', year: 2011 },
];
export const deliveredSqft = delivered.reduce((t, d) => t + d.sqft, 0);
export const totalHomes = current.reduce((t, p) => t + Number(homes(p) || 0), 0);

export const groups: { key: GroupKey; title: string; note: string }[] = [
  { key: 'ongoing', title: 'Ongoing', note: 'Under construction and new launches' },
  { key: 'ready', title: 'Ready to move', note: 'Completed, with homes available' },
  { key: 'completed', title: 'Completed', note: `${delivered.length} buildings, 2011 to 2020` },
  { key: 'upcoming', title: 'Upcoming', note: 'The next address' },
];
