// Rebuilds the three fixtures from the values measured in the live browser audit on 10 Dec 2026.
// They are reconstructed snapshots (same head tags, heading structure, image and alt counts), not copies of client source.
import { writeFileSync } from 'node:fs';
const imgs = (total, missing) => Array.from({ length: total }, (_, i) => `<img src="/img/${i}.jpg"${i < missing ? '' : ` alt="Photo ${i + 1}"`}>`).join('\n');
const body = (n) => `<p>${'Content '.repeat(n)}</p>`;
const page = (head, main) => `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n${head}\n</head>\n<body>\n${main}\n</body>\n</html>\n`;

// 1. Gomakto (travel booking) as measured: 7-char title, no description / H1 / canonical / OG / JSON-LD, 7 of 50 images without alt.
writeFileSync('fixtures/gomakto-before.html', page(
  `<title>Gomakto</title>\n<meta name="viewport" content="width=device-width,initial-scale=1">`,
  ['YOUR COOL-DOWN GETAWAY', 'YOUR DREAM SUMMER, DELIVERED', 'HOLIDAYS MADE FOR YOU', 'WHAT OUR CLIENTS SAY.', 'Beyond Borders', 'Reach Out to Us'].map((h) => `<h2>${h}</h2>`).join('\n') + body(600) + imgs(50, 7)));

// 2. Asides (interior design) as measured: good head tags, Organization JSON-LD, no H1, 29 of 65 images without alt.
writeFileSync('fixtures/asides-before.html', page(
  `<title>Asides — Architecture and Interior Design Studio</title>
<meta name="description" content="Asides is an architecture and interior design studio creating considered residential and commercial spaces — from concept and space planning through to detailing and delivery.">
<meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no">
<link rel="canonical" href="https://asides.in/">
<meta property="og:title" content="Asides — Architecture and Interior Design Studio">
<meta property="og:description" content="Asides is an architecture and interior design studio.">
<meta property="og:image" content="https://asides.in/assets/asides/assets/images/logos/asides.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Asides","url":"https://asides.in/"}</script>`,
  ['ABOUT US', 'Trending Styles', 'Latest Works', 'Work Process', 'What Our Clients Say', 'Blog & Publications'].map((h) => `<h2>${h}</h2>`).join('\n') + body(900) + imgs(65, 29)));

// 3. Gomakto after the recommended head/heading/alt/schema fixes (what the case study proposes; not deployed to the client).
writeFileSync('fixtures/gomakto-after.html', page(
  `<title>Holiday Packages from Dubai &amp; UAE | Gomakto Travel</title>
<meta name="description" content="Book holiday packages from the UAE with Gomakto: summer getaways, visa-ready itineraries and 24/7 support. Get a free quote today.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="https://www.gomakto.com/">
<link rel="alternate" hreflang="en" href="https://www.gomakto.com/">
<link rel="alternate" hreflang="ar" href="https://www.gomakto.com/ar/">
<link rel="alternate" hreflang="x-default" href="https://www.gomakto.com/">
<meta property="og:title" content="Holiday Packages from Dubai &amp; UAE | Gomakto Travel">
<meta property="og:description" content="Summer getaways and holiday packages from the UAE.">
<meta property="og:image" content="https://www.gomakto.com/og.jpg">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"TravelAgency","name":"Gomakto","url":"https://www.gomakto.com/","address":{"@type":"PostalAddress","addressCountry":"AE"}}</script>`,
  `<h1>Holiday packages from Dubai and the UAE</h1>\n` + ['Your cool-down getaway', 'Holidays made for you', 'What our clients say', 'Beyond borders', 'Reach out to us'].map((h) => `<h2>${h}</h2>`).join('\n') + body(600) + imgs(50, 0)));
