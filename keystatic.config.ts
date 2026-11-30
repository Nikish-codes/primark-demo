import { config, fields, collection, singleton } from '@keystatic/core';

// What Primark's team can edit themselves at /keystatic.
// Everything is stored as plain YAML files in src/content, so the site stays fully static.

const image = (label: string, folder: string) =>
  fields.image({ label, directory: `src/assets/media/${folder}`, publicPath: `../../assets/media/${folder}/` });

const stat = fields.object({
  value: fields.text({ label: 'Number', description: 'e.g. 3000, 1.8, 15' }),
  suffix: fields.text({ label: 'After the number', description: 'e.g. +, M+, acres' }),
  label: fields.text({ label: 'What it means' }),
});

export default config({
  storage: { kind: 'local' },
  ui: { brand: { name: 'Primark website' } },
  singletons: {
    site: singleton({
      label: 'Company and homepage',
      path: 'src/content/site/site',
      format: { data: 'yaml' },
      schema: {
        heroEyebrow: fields.text({ label: 'Small line above the headline' }),
        heroHeadline: fields.text({ label: 'Homepage headline', multiline: true }),
        heroImage: image('Hero still (shown first, while the film loads)', 'home'),
        heroVideoDesktop: fields.text({ label: 'Hero film, wide (file in public/media)' }),
        heroVideoMobile: fields.text({ label: 'Hero film, tall for phones (file in public/media)' }),
        manifesto: fields.text({ label: 'Manifesto paragraph', multiline: true }),
        stats: fields.array(stat, { label: 'Counters', itemLabel: (p) => `${p.fields.value.value}${p.fields.suffix.value} ${p.fields.label.value}` }),
        legacyIntro: fields.text({ label: 'Legacy section intro', multiline: true }),
        milestones: fields.array(
          fields.object({
            year: fields.text({ label: 'Year' }),
            name: fields.text({ label: 'Project' }),
            place: fields.text({ label: 'Place' }),
            area: fields.text({ label: 'Area, e.g. 30,000 sq ft' }),
          }),
          { label: 'Delivered projects', itemLabel: (p) => `${p.fields.year.value} · ${p.fields.name.value}` },
        ),
        leaders: fields.array(
          fields.object({ name: fields.text({ label: 'Name' }), role: fields.text({ label: 'Role' }) }),
          { label: 'Leadership', itemLabel: (p) => p.fields.name.value },
        ),
        founderLine: fields.text({ label: 'Founder quote', multiline: true }),
        phone: fields.text({ label: 'Sales phone (digits with country code)' }),
        whatsapp: fields.text({ label: 'WhatsApp number (digits with country code)' }),
        email: fields.text({ label: 'Sales email' }),
        address: fields.text({ label: 'Office address', multiline: true }),
        social: fields.array(
          fields.object({ name: fields.text({ label: 'Network' }), url: fields.url({ label: 'Link' }) }),
          { label: 'Social links', itemLabel: (p) => p.fields.name.value },
        ),
      },
    }),
  },
  collections: {
    projects: collection({
      label: 'Projects',
      slugField: 'name',
      path: 'src/content/projects/*',
      format: { data: 'yaml' },
      columns: ['name', 'status'],
      schema: {
        name: fields.slug({ name: { label: 'Project name' } }),
        order: fields.integer({ label: 'Order on the homepage', defaultValue: 1 }),
        hasPage: fields.checkbox({ label: 'Has its own page on the site', defaultValue: false }),
        status: fields.select({
          label: 'Status',
          options: [
            { label: 'Ready to move', value: 'ready' },
            { label: 'Under construction', value: 'construction' },
            { label: 'New launch', value: 'launch' },
          ],
          defaultValue: 'ready',
        }),
        tagline: fields.text({ label: 'One-line promise' }),
        intro: fields.text({ label: 'Introduction', multiline: true }),
        location: fields.text({ label: 'Locality' }),
        accent: fields.text({ label: 'Accent colour (hex)', defaultValue: '#8a5a3c' }),
        accentInk: fields.text({ label: 'Text colour on the accent (hex)', defaultValue: '#f6f2ea' }),
        rera: fields.text({ label: 'TS RERA number' }),
        keyFacts: fields.array(stat, { label: 'Key numbers', itemLabel: (p) => `${p.fields.value.value}${p.fields.suffix.value} ${p.fields.label.value}` }),
        price: fields.text({ label: 'Price line, e.g. ₹5,199 per sq ft' }),
        offer: fields.object(
          {
            active: fields.checkbox({ label: 'Show the offer', defaultValue: false }),
            title: fields.text({ label: 'Offer headline' }),
            detail: fields.text({ label: 'Offer detail / terms' }),
          },
          { label: 'Current offer' },
        ),
        cardImage: image('Homepage card image', 'projects'),
        heroImage: image('Page hero still', 'projects'),
        heroVideoDesktop: fields.text({ label: 'Hero film, wide (file in public/media)' }),
        heroVideoMobile: fields.text({ label: 'Hero film, tall (file in public/media)' }),
        story: fields.array(
          fields.object({
            title: fields.text({ label: 'Heading' }),
            body: fields.text({ label: 'Text', multiline: true }),
            image: image('Image', 'projects'),
          }),
          { label: 'Story blocks', itemLabel: (p) => p.fields.title.value },
        ),
        amenities: fields.array(
          fields.object({
            group: fields.text({ label: 'Group, e.g. Fitness' }),
            items: fields.array(fields.text({ label: 'Amenity' }), { label: 'Amenities', itemLabel: (p) => p.value }),
          }),
          { label: 'Amenities', itemLabel: (p) => p.fields.group.value },
        ),
        clubhouses: fields.array(
          fields.object({
            name: fields.text({ label: 'Clubhouse name' }),
            image: image('Image', 'projects'),
            floors: fields.array(
              fields.object({
                level: fields.text({ label: 'Level, e.g. Ground floor' }),
                items: fields.array(fields.text({ label: 'Space' }), { label: 'Spaces', itemLabel: (p) => p.value }),
              }),
              { label: 'Floors', itemLabel: (p) => p.fields.level.value },
            ),
          }),
          { label: 'Clubhouses', itemLabel: (p) => p.fields.name.value },
        ),
        masterplan: fields.object(
          {
            image: image('Master plan image', 'projects'),
            points: fields.array(fields.text({ label: 'Feature' }), { label: 'Numbered features (in plan order)', itemLabel: (p) => p.value }),
          },
          { label: 'Master plan' },
        ),
        units: fields.array(
          fields.object({
            type: fields.text({ label: 'Type, e.g. 3 BHK' }),
            facing: fields.text({ label: 'Facing' }),
            carpet: fields.integer({ label: 'Carpet area (sq ft)' }),
            saleable: fields.integer({ label: 'Saleable area (sq ft)' }),
          }),
          { label: 'Homes', itemLabel: (p) => `${p.fields.type.value} ${p.fields.facing.value} ${p.fields.saleable.value}` },
        ),
        gallery: fields.array(image('Photo', 'projects'), { label: 'Gallery' }),
        location: fields.array(
          fields.object({
            group: fields.text({ label: 'Group, e.g. Work' }),
            places: fields.array(
              fields.object({ place: fields.text({ label: 'Place' }), minutes: fields.integer({ label: 'Minutes away' }) }),
              { label: 'Places', itemLabel: (p) => `${p.fields.place.value} ${p.fields.minutes.value} min` },
            ),
          }),
          { label: 'Location highlights', itemLabel: (p) => p.fields.group.value },
        ),
        mapUrl: fields.url({ label: 'Google Maps link' }),
        walkthroughYoutube: fields.text({ label: 'Walkthrough film (YouTube video id)' }),
        progress: fields.array(
          fields.object({
            month: fields.text({ label: 'Month, e.g. November 2026' }),
            note: fields.text({ label: 'What happened', multiline: true }),
            youtube: fields.text({ label: 'YouTube video id (optional)' }),
            image: image('Photo (optional)', 'progress'),
          }),
          { label: 'Construction progress (newest first)', itemLabel: (p) => p.fields.month.value },
        ),
        disclosure: fields.text({ label: 'Legal and lender disclosure', multiline: true }),
        sellDoCampaign: fields.text({ label: 'Sell.Do campaign code (srd)' }),
      },
    }),
    testimonials: collection({
      label: 'Resident films',
      slugField: 'title',
      path: 'src/content/testimonials/*',
      format: { data: 'yaml' },
      schema: {
        title: fields.slug({ name: { label: 'Title' } }),
        project: fields.text({ label: 'Project' }),
        youtube: fields.text({ label: 'YouTube video id' }),
        quote: fields.text({ label: 'Short quote', multiline: true }),
      },
    }),
  },
});
