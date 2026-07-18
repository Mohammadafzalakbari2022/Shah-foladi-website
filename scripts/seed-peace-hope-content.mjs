/**
 * Sync Peace Hope structure/copy into Shah Foladi DB assets + SQL seed file.
 * Brand mentions become Shah Foladi; tour guide personal names are NOT copied.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import sharp from "sharp";

const ROOT = process.cwd();
const ARCHIVE = path.join(ROOT, "peace-hope-media", "archive");
const PUBLIC_GALLERY = path.join(ROOT, "public", "media", "peace-hope", "gallery");
const SCRAPED = path.join(ROOT, "peace-hope-media", "scraped-content.json");
const SQL_OUT = path.join(ROOT, "supabase", "migrations", "20260718190000_peace_hope_full_content_sync.sql");

function sqlStr(v) {
  if (v == null || v === "") return "null";
  return `'${String(v).replace(/'/g, "''")}'`;
}

function sqlJson(v) {
  if (v == null) return "null";
  return sqlStr(JSON.stringify(v));
}

const GALLERY_FILES = [
  { file: "PHOTO-2026-01-31-10-46-51.jpg", tag: "Bamyan", title: "Bamyan highlands" },
  { file: "WhatsApp-Image-2025-04-21-at-07.35.06_1a042c64.jpg", tag: "Bamyan", title: "Band-e-Amir moment" },
  { file: "6.jpg", tag: "Bamyan", title: "Buddha valley light" },
  { file: "2.jpg", tag: "Bamyan", title: "Central Afghanistan cliffs" },
  { file: "WhatsApp-Image-2025-04-21-at-07.09.14_e62a8aa1.jpg", tag: "Kabul", title: "Kabul city view" },
  { file: "WhatsApp-Image-2024-09-23-at-5.05.50-PM-1.jpeg", tag: "Kabul", title: "Kabul streets" },
  { file: "PHOTO-2026-01-31-10-46-50-2.jpg", tag: "Kabul", title: "Capital evening" },
  { file: "5.jpg", tag: "Kabul", title: "Gardens and hills" },
  { file: "WhatsApp-Image-2024-09-23-at-4.53.39-PM-6.jpeg", tag: "Ghazni", title: "Ghazni heritage" },
  { file: "WhatsApp-Image-2024-09-23-at-4.53.49-PM-2.jpeg", tag: "Ghazni", title: "Historic Ghazni" },
  { file: "WhatsApp-Image-2024-09-23-at-4.53.39-PM-9.jpeg", tag: "Ghazni", title: "Old city textures" },
  { file: "WhatsApp-Image-2025-04-21-at-07.09.13_788765d7.jpg", tag: "Ghazni", title: "Mountain road" },
  { file: "WhatsApp-Image-2024-09-23-at-4.53.45-PM-3.jpeg", tag: "Mazar Sharif", title: "Blue mosque details" },
  { file: "WhatsApp-Image-2024-09-23-at-4.53.39-PM-1.jpeg", tag: "Mazar Sharif", title: "Northern Afghanistan" },
  { file: "Rawza-Sharif-MAzar.jpg", tag: "Mazar Sharif", title: "Rawza Sharif" },
  { file: "WhatsApp-Image-2024-10-08-at-4.02.38-PM.jpeg", tag: "Mazar Sharif", title: "Mazar courtyard" },
  { file: "WhatsApp-Image-2024-09-23-at-4.53.50-PM.jpeg", tag: "Bamyan", title: "Travelers on the trail" },
  { file: "WhatsApp-Image-2024-09-23-at-5.05.43-PM.jpeg", tag: "Kabul", title: "Local markets" },
  { file: "WhatsApp-Image-2024-10-08-at-4.00.15-PM.jpeg", tag: "Bamyan", title: "Valley overlook" },
  { file: "WhatsApp-Image-2024-10-08-at-4.00.34-PM.jpeg", tag: "Kabul", title: "City life" },
  { file: "WhatsApp-Image-2024-09-23-at-4.53.43-PM-2.jpeg", tag: "Ghazni", title: "Desert approaches" },
  { file: "8.jpg", tag: "Bamyan", title: "Blue lakes shore" },
  { file: "7.jpg", tag: "Kabul", title: "Afghan hospitality" },
  { file: "PHOTO-2026-01-31-10-46-49-3.jpg", tag: "Mazar Sharif", title: "Northern light" },
  { file: "WhatsApp-Image-2024-10-08-at-4.02.03-PM.jpeg", tag: "Ghazni", title: "Road journey" },
  { file: "WhatsApp-Image-2025-04-21-at-07.09.13_847595dd.jpg", tag: "Kabul", title: "Guided city walk" },
  { file: "WhatsApp-Image-2024-10-08-at-3.57.27-PM.jpeg", tag: "Bamyan", title: "Highland path" },
  { file: "PHOTO-2026-01-30-14-36-25-3.jpg", tag: "Mazar Sharif", title: "Bazaar colors" },
  { file: "PHOTO-2026-01-30-14-36-25.jpg", tag: "Kabul", title: "Travel moments" },
  { file: "IMG_3715.webp", tag: "Bamyan", title: "Mountain stillness" },
  { file: "95d11d9e-b47e-45dd-862b-763249fea194.webp", tag: "Ghazni", title: "Historic towers" },
  { file: "WhatsApp-Image-2025-04-21-at-07.35.06_32f5f4bf-1-1-1.webp", tag: "Mazar Sharif", title: "Blue tiles" },
];

const FAQS = [
  { cat: "General Travel", q: "Do I need a visa to visit Afghanistan?", a: "Yes, most travelers need a visa before arrival. We can guide you through the process and provide the necessary invitation documents if required. The application is usually handled through Afghan embassies or authorized channels." },
  { cat: "General Travel", q: "Is it safe to travel to Afghanistan?", a: "Safety depends on the regions visited and current conditions. Our tours are carefully planned in safe and approved travel areas, and we continuously monitor the situation. We also work with local partners for reliable on-ground support." },
  { cat: "General Travel", q: "Can I travel alone or do I need a group?", a: "Both options are available. You can join a group tour or request a private itinerary if you prefer to travel independently or with your own companions." },
  { cat: "General Travel", q: "Who guides the tour?", a: "All tours are led by local guides who are familiar with the regions, culture, and logistics. In some areas, additional local support is arranged for smoother travel." },
  { cat: "General Travel", q: "What kind of accommodation is included?", a: "We use clean, comfortable hotels or guesthouses depending on the destination. In major cities, hotel standards are better, while in remote areas, accommodation is more basic but carefully selected." },
  { cat: "General Travel", q: "How does transportation work?", a: "All ground transportation is included in our packages. We use private vehicles with experienced drivers who understand local routes and conditions." },
  { cat: "General Travel", q: "What is included in the tour price?", a: "Typically, our packages include accommodation, local transport, guide services, and planned itinerary activities. Not included are international flights, visa fees, and personal expenses." },
  { cat: "General Travel", q: "When is the best time to visit?", a: "The best travel seasons are spring (April–June) and autumn (September–October), when weather conditions are more comfortable for travel across different regions." },
  { cat: "General Travel", q: "What should I pack?", a: "We recommend comfortable clothing suitable for both warm and cooler weather, good walking shoes, personal medication, and basic travel essentials. A detailed packing list is shared after booking." },
  { cat: "Contact & Booking", q: "How do I book a tour?", a: "You can contact us directly through WhatsApp, email, or the contact form on our website. Once we confirm your itinerary, we guide you through the next steps." },
  { cat: "Packages", q: "Can I customize my itinerary?", a: "Yes. We can adjust routes, destinations, and travel pace based on your interests, time, and budget. Custom trips are one of our main services." },
  { cat: "General Travel", q: "Where do you operate?", a: "We operate across multiple regions including Kabul, Bamyan, Mazar-e-Sharif, Herat, Ghor, Kandahar and surrounding areas depending on the itinerary." },
  { cat: "General Travel", q: "Can I get a SIM card and internet?", a: "Yes, mobile SIM cards and internet packages can be arranged. Connectivity is generally available in cities, while remote areas may have limited service." },
  { cat: "Contact & Booking", q: "How does payment work?", a: "Payment details are shared after booking confirmation. A deposit is usually required, and the remaining balance is handled before or at arrival depending on the package." },
  { cat: "General Travel", q: "What food will I try?", a: "Afghan cuisine includes Kabuli Pulao, Mantu, Ashak, Kebab, and Bolani — among many regional specialties." },
  { cat: "General Travel", q: "Is travel suitable for women?", a: "Yes. We offer respectful, safe and women-friendly arrangements, including female guide options where available." },
  { cat: "General Travel", q: "What currency is used?", a: "The Afghan Afghani (AFN). Cash is widely used. ATMs have limited availability — bring USD or EUR for exchange." },
  { cat: "General Travel", q: "Do you provide support during the trip?", a: "Yes, our team is available throughout your journey." },
  { cat: "Packages", q: "How do I choose the right package?", a: "Short tours cover highlights, longer ones explore more regions in depth. Tell us your dates, pace, and interests and we will recommend the best fit." },
  { cat: "Packages", q: "Can packages be combined or shortened?", a: "Yes, we can customize routes to match your schedule." },
  { cat: "Packages", q: "Are departure dates fixed?", a: "Some are fixed group departures, others are flexible for private trips." },
  { cat: "Services", q: "Can I book transport or a guide only?", a: "Yes, individual services are available." },
  { cat: "Services", q: "Do you help with custom travel planning?", a: "Yes, we assist with routes, logistics and arrangements." },
  { cat: "About Us", q: "How experienced is your team?", a: "We have over 6 years of experience organizing tours across Afghanistan." },
  { cat: "About Us", q: "Do you work with international travelers?", a: "Yes, we have served travelers from over 70 nationalities." },
  { cat: "Contact & Booking", q: "How quickly will I receive a response?", a: "Usually very quickly, especially via WhatsApp." },
  { cat: "Contact & Booking", q: "When is booking confirmed?", a: "Booking is confirmed after availability check and agreement." },
];

const SERVICES = [
  { slug: "group-private-tours", title: "Group & Private Tours", summary: "Join a scheduled trip or travel privately with an itinerary built around your pace and interests.", description: "Choose a fixed group departure or a fully private journey. We plan pacing, overnight cities, and daily highlights so your trip feels clear and comfortable from day one." },
  { slug: "custom-travel-planning", title: "Custom Travel Planning", summary: "We help design your journey from the ground up, based on where you want to go and how you prefer to travel.", description: "Share your dates, interests, and comfort level. We build a route across Afghanistan (and neighboring regions when relevant) with logistics, guides, and realistic timing." },
  { slug: "transport-local-guides", title: "Transport & Local Guides", summary: "Reliable vehicles and experienced local guides to make your travel smooth and informed.", description: "Private vehicles with experienced drivers plus local guides who know culture, history, and on-the-ground conditions — so you travel with confidence." },
  { slug: "package-tours", title: "Package Tours", summary: "Culture, history and sightseeing tours.", description: "Curated multi-day packages covering Kabul, Bamyan, Mazar-e-Sharif, Herat, Ghor, Wakhan, and more — designed for culture, nature, and heritage." },
  { slug: "travel-support", title: "Travel Support & Coordination", summary: "From arrival to departure, we handle the details so you can focus on the experience.", description: "Airport coordination, day-to-day adjustments, accommodation checks, and continuous communication throughout your journey." },
  { slug: "female-guide-tours", title: "Female Guide Tours", summary: "We offer female guide tours for travelers seeking comfortable, cultural, and locally connected experiences across Afghanistan.", description: "Women-friendly arrangements with female guide options where available, respectful pacing, and clear communication for solo travelers and groups." },
  { slug: "family-packages", title: "Family Packages", summary: "Safe and comfortable family travel.", description: "Balanced itineraries for families — shorter walking days when needed, trusted stays, and support that keeps everyone comfortable." },
];

const STANDARD_INCLUDES = [
  "Airport transfers",
  "Private transport with driver",
  "Local guide services",
  "Accommodation (hotels / guesthouses)",
  "Entry fees for planned sites",
  "Meals as listed in the itinerary",
];
const STANDARD_EXCLUDES = [
  "International flights",
  "Afghanistan visa fees",
  "Travel insurance",
  "Personal expenses",
  "Optional activities not listed",
];

async function ensureGalleryCopies() {
  await fs.mkdir(PUBLIC_GALLERY, { recursive: true });
  const rows = [];
  let i = 0;
  for (const item of GALLERY_FILES) {
    const src = path.join(ARCHIVE, item.file);
    try {
      await fs.access(src);
    } catch {
      console.warn("missing archive", item.file);
      continue;
    }
    const outName = `${String(++i).padStart(2, "0")}-${item.tag.toLowerCase().replace(/\s+/g, "-")}${path.extname(item.file).toLowerCase().replace("jpeg", ".jpg").replace("webp", ".jpg")}`;
    const dest = path.join(PUBLIC_GALLERY, outName.endsWith(".jpg") ? outName : outName.replace(/\.[^.]+$/, ".jpg"));
    if (/\.webp$/i.test(item.file) || /\.avif$/i.test(item.file)) {
      await sharp(src).jpeg({ quality: 86 }).toFile(dest);
    } else {
      await fs.copyFile(src, dest);
    }
    rows.push({
      title_en: item.title,
      location_tag: item.tag,
      image_url: `/media/peace-hope/gallery/${path.basename(dest)}`,
      sort_order: i,
    });
  }
  return rows;
}

async function main() {
  const scraped = JSON.parse(await fs.readFile(SCRAPED, "utf8"));
  const galleryRows = await ensureGalleryCopies();

  const lines = [];
  lines.push("-- Full Peace Hope content sync for Shah Foladi (admin-editable)");
  lines.push("-- Rebranded copy; team/guide personal identities are not copied.");
  lines.push("");

  // Packages: exact Peace Hope marketing copy (rebranded), admin-editable
  const packagesExact = [
    {
      slug: "kabul-bamyan-5-day",
      title: "5-Day Kabul & Bamyan Experience",
      route: "Kabul • Bamyan",
      days: 5,
      summary: "A short journey combining Kabul’s energy with Bamyan’s calm beauty.",
      description:
        "Explore Kabul and Bamyan in 5 days. Discover Afghanistan’s capital, historic sites, and the breathtaking Buddha Valley on a short cultural adventure.\n\nWant to join a small group instead of traveling privately? We run limited group tours throughout the year, designed for a more shared and social experience.\n\nTravel in Afghanistan is a unique experience and requires some flexibility. Routes and timings may adjust depending on local conditions to ensure safety and comfort.\n\nWe recommend modest clothing in respect of local culture. Your guide will always be there to help you feel comfortable and informed throughout the journey.",
    },
    {
      slug: "central-northern-7-day",
      title: "7-Day Central & Northern Journey",
      route: "Kabul • Bamyan • Mazar-e-Sharif",
      days: 7,
      summary: "Culture, history, and scenic landscapes across Afghanistan.",
      description:
        "A week-long journey through Kabul, Bamyan, and Mazar-e-Sharif — combining cultural heritage, mountain landscapes, and the iconic Blue Mosque region of the north.\n\nThis itinerary balances city exploration with highland scenery and is suitable for first-time visitors who want a clear, well-supported introduction to Afghanistan.",
    },
    {
      slug: "central-afghanistan-9-day",
      title: "9-Day Central Afghanistan Adventure",
      route: "Kabul • Bamyan • Ghor",
      days: 9,
      summary: "Mountains, lakes, and ancient sites.",
      description:
        "Travel through central Afghanistan with time for Bamyan’s valleys and lakes plus the remote heritage of Ghor, including approaches toward the legendary Minaret of Jam region when conditions allow.\n\nDesigned for travelers who want more depth than a short capital-and-highlands trip, with a comfortable but flexible pace.",
    },
    {
      slug: "central-western-10-day",
      title: "10-Day Central & Western Expedition",
      route: "Kabul • Bamyan • Ghor • Herat",
      days: 10,
      summary: "Historic cities and remote landscapes.",
      description:
        "A ten-day expedition linking central highlands with western Afghanistan’s artistic capital, Herat — Citadel, Friday Mosque, and Timurid heritage — via Bamyan and Ghor.\n\nIdeal for travelers who want historic cities, remote landscapes, and a broader geographic arc in one journey.",
    },
    {
      slug: "wakhan-pamir-14-day",
      title: "14-Day Wakhan & Pamir Adventure",
      route: "Wakhan • Pamir",
      days: 14,
      summary: "Remote high-altitude journey.",
      description:
        "One of the most remote and untouched journeys in the region — Wakhan Corridor and Pamir landscapes, Wakhi villages, high passes, and wild nature.\n\nThis adventure requires good fitness, flexibility, and a willingness to travel far from major cities with carefully planned logistics.",
    },
    {
      slug: "complete-afghanistan-15-day",
      title: "15-Day Complete Afghanistan Journey",
      route: "Nationwide",
      days: 15,
      summary: "Full exploration of Afghanistan.",
      description:
        "A complete nationwide journey across major cultural and scenic regions — including Kabul, Bamyan, Ghor, Kandahar, Herat, Ghazni, Mazar-e-Sharif and surrounding areas depending on conditions.\n\nBuilt for travelers who want the fullest overview of Afghanistan in a single carefully guided expedition.",
    },
  ];

  const notesExact =
    "Travel in Afghanistan is a unique experience and requires some flexibility. Routes and timings may adjust depending on local conditions to ensure safety and comfort.\n\nWe recommend modest clothing in respect of local culture. Your guide will always be there to help you feel comfortable and informed throughout the journey.";
  const audienceExact =
    "First-time visitors to Afghanistan; travelers interested in culture, history, and landscapes; photographers looking for unique and authentic scenes; those who prefer a balanced pace — not too rushed, not too slow.";

  for (const pkg of packagesExact) {
    lines.push(`update public.packages set
      title_en = ${sqlStr(pkg.title)},
      summary_en = ${sqlStr(pkg.summary)},
      description_en = ${sqlStr(pkg.description)},
      route_label = ${sqlStr(pkg.route)},
      duration_days = ${pkg.days},
      includes = ${sqlJson(STANDARD_INCLUDES)}::jsonb,
      excludes = ${sqlJson(STANDARD_EXCLUDES)}::jsonb,
      important_notes_en = ${sqlStr(notesExact)},
      audience_en = ${sqlStr(audienceExact)},
      travel_style = ${sqlJson({ type: "Small group or private tour", pace: "Comfortable and flexible", accommodation: "Clean local hotels / guesthouses", transport: "Private vehicle with driver" })}::jsonb,
      is_published = true,
      updated_at = now()
    where slug = ${sqlStr(pkg.slug)};`);
    lines.push("");
  }

  // Services
  SERVICES.forEach((s, idx) => {
    lines.push(`update public.services set
      title_en = ${sqlStr(s.title)},
      summary_en = ${sqlStr(s.summary)},
      description_en = ${sqlStr(s.description)},
      sort_order = ${idx + 1},
      is_published = true,
      updated_at = now()
    where slug = ${sqlStr(s.slug)};`);
  });
  lines.push("");

  // Upcoming tours — upsert all inventory dates
  const upcoming = [
    { slug: "june-2026-10-day", title: "13–22 June 2026 Afghanistan Tour", start: "2026-06-13", end: "2026-06-22", nights: 9, days: 10, badge: null, summary: "9 nights / 10 days group expedition across carefully selected Afghan regions.", img: "/media/peace-hope/upcoming/june-2026-10-day.jpg", code: "UPC-001", sort: 1 },
    { slug: "july-2026-7-day", title: "5–11 July 2026 Afghanistan Tour", start: "2026-07-05", end: "2026-07-11", nights: 6, days: 7, badge: "Discounted price", summary: "6 nights / 7 days discounted group departure for summer travelers.", img: "/media/peace-hope/upcoming/july-2026-7-day.jpg", code: "UPC-002", sort: 2 },
    { slug: "august-2026-10-day", title: "6–15 August 2026 Afghanistan Tour", start: "2026-08-06", end: "2026-08-15", nights: 9, days: 10, badge: null, summary: "9 nights / 10 days August group journey through culture and landscapes.", img: "/media/peace-hope/upcoming/august-2026-10-day.jpg", code: "UPC-003", sort: 3 },
    { slug: "september-2026-cross-border", title: "4–17 September 2026 Uzbekistan & Afghanistan", start: "2026-09-04", end: "2026-09-17", nights: 13, days: 14, badge: "Special trip including Uzbekistan & Afghanistan", summary: "13 nights / 14 days special cross-border journey including Uzbekistan and Afghanistan.", img: "/media/peace-hope/upcoming/september-2026-cross-border.jpg", code: "UPC-004", sort: 4 },
    { slug: "september-2026-northern-pakistan", title: "18–30 September 2026 Northern Pakistan", start: "2026-09-18", end: "2026-09-30", nights: 12, days: 13, badge: "Special trip of Northern Pakistan", summary: "12 nights / 13 days special journey focused on Northern Pakistan landscapes and culture.", img: "/media/peace-hope/destinations/panjshir.jpg", code: "UPC-006", sort: 5 },
    { slug: "september-2026-9-day", title: "19–27 September 2026 Afghanistan Tour", start: "2026-09-19", end: "2026-09-27", nights: 8, days: 9, badge: null, summary: "8 nights / 9 days September group tour across key Afghan destinations.", img: "/media/peace-hope/destinations/herat.jpg", code: "UPC-007", sort: 6 },
    { slug: "october-2026-7-day", title: "3–9 October 2026 Afghanistan Tour", start: "2026-10-03", end: "2026-10-09", nights: 6, days: 7, badge: null, summary: "6 nights / 7 days early October group departure.", img: "/media/peace-hope/destinations/kabul.jpg", code: "UPC-008", sort: 7 },
    { slug: "october-2026-14-day", title: "10–23 October 2026 Afghanistan Tour", start: "2026-10-10", end: "2026-10-23", nights: 13, days: 14, badge: null, summary: "13 nights / 14 days in-depth October expedition across Afghanistan.", img: "/media/peace-hope/upcoming/october-2026-14-day.jpg", code: "UPC-005", sort: 8 },
    { slug: "october-2026-monkeyinc", title: "MonkeyInc Afghanistan Tour | 17–26 October 2026", start: "2026-10-17", end: "2026-10-26", nights: 9, days: 10, badge: "Partner group tour", summary: "10 days / 9 nights partner group departure for the MonkeyInc Afghanistan Tour.", img: "/media/peace-hope/destinations/bamyan.jpg", code: "UPC-009", sort: 9 },
  ];

  for (const u of upcoming) {
    lines.push(`insert into public.tour_departures as t
      (slug, title_en, summary_en, start_date, end_date, nights, days, badge, image_url, reference_code, sort_order, is_published, updated_at)
    values (
      ${sqlStr(u.slug)}, ${sqlStr(u.title)}, ${sqlStr(u.summary)}, ${sqlStr(u.start)}, ${sqlStr(u.end)},
      ${u.nights}, ${u.days}, ${sqlStr(u.badge)}, ${sqlStr(u.img)}, ${sqlStr(u.code)}, ${u.sort}, true, now()
    )
    on conflict (slug) do update set
      title_en = excluded.title_en,
      summary_en = excluded.summary_en,
      start_date = excluded.start_date,
      end_date = excluded.end_date,
      nights = excluded.nights,
      days = excluded.days,
      badge = excluded.badge,
      image_url = excluded.image_url,
      reference_code = coalesce(t.reference_code, excluded.reference_code),
      sort_order = excluded.sort_order,
      is_published = true,
      updated_at = now();`);
  }
  lines.push("");

  // FAQs — replace set
  lines.push("delete from public.faqs;");
  FAQS.forEach((f, idx) => {
    lines.push(`insert into public.faqs (category, question_en, answer_en, sort_order, is_published)
      values (${sqlStr(f.cat)}, ${sqlStr(f.q)}, ${sqlStr(f.a)}, ${idx + 1}, true);`);
  });
  lines.push("");

  // Gallery — replace with Peace Hope gallery set
  lines.push("delete from public.gallery_images;");
  galleryRows.forEach((g) => {
    lines.push(`insert into public.gallery_images (title_en, image_url, location_tag, sort_order, is_published)
      values (${sqlStr(g.title_en)}, ${sqlStr(g.image_url)}, ${sqlStr(g.location_tag)}, ${g.sort_order}, true);`);
  });
  lines.push("");

  // Blog articles — real travel guides only
  const articles = (scraped.articles || []).filter(
    (a) => a.content_en && /visa|food|safe|lifestyle|tips|geography|wear/i.test(a.title_en + a.url) && !/itinerary/i.test(a.title_en),
  );
  const slugify = (t) =>
    t
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80);

  for (const a of articles) {
    const slug = slugify(a.title_en);
    const content = String(a.content_en).replace(/Peace Hope/gi, "Shah Foladi");
    const excerpt = String(a.excerpt_en || content.slice(0, 180)).replace(/Peace Hope/gi, "Shah Foladi");
    const image =
      a.images?.[0]?.includes("wp-content")
        ? `/media/peace-hope/destinations/bamyan.jpg`
        : `/media/peace-hope/destinations/kabul.jpg`;
    lines.push(`insert into public.blog_posts as b
      (slug, title_en, excerpt_en, content_en, image_url, is_published, published_at, updated_at)
    values (
      ${sqlStr(slug)}, ${sqlStr(a.title_en)}, ${sqlStr(excerpt)}, ${sqlStr(content)},
      ${sqlStr(image)}, true, now(), now()
    )
    on conflict (slug) do update set
      title_en = excluded.title_en,
      excerpt_en = excluded.excerpt_en,
      content_en = excluded.content_en,
      image_url = excluded.image_url,
      is_published = true,
      updated_at = now();`);
  }
  lines.push("");

  // Team roles (structure only — no Peace Hope personal identities)
  lines.push("delete from public.team_members;");
  const team = [
    { name: "Founder & Director", role: "Owner / Founder", bio: "Leads Shah Foladi Travel Agency with on-the-ground planning, responsible routes, and clear traveler communication." },
    { name: "Senior Tour Guide", role: "Tour Guide", bio: "Experienced cultural guide covering Kabul, Bamyan, Mazar-e-Sharif, Herat, and surrounding regions." },
    { name: "Female Tour Guide", role: "Tour Guide", bio: "Supports women-friendly and family journeys with cultural insight and comfortable pacing." },
    { name: "Logistics Lead", role: "Logistic Expert", bio: "Coordinates vehicles, overnight stays, and day-to-day route adjustments across provinces." },
    { name: "Guest Relations", role: "Customer Service", bio: "Handles inquiries, booking confirmations, and traveler support before and during the trip." },
    { name: "Operations Assistant", role: "Tour Guide & Operations Assistant", bio: "Assists guides and operations for smooth airport transfers and daily itinerary flow." },
    { name: "Support Specialist", role: "Support Specialist", bio: "Provides WhatsApp and on-trip coordination so travelers always know the next step." },
    { name: "Senior Driver", role: "Senior Driver", bio: "Experienced mountain and city driver familiar with Afghan routes and road conditions." },
  ];
  team.forEach((m, idx) => {
    lines.push(`insert into public.team_members (name, role_en, bio_en, image_url, sort_order, is_published, updated_at)
      values (${sqlStr(m.name)}, ${sqlStr(m.role)}, ${sqlStr(m.bio)}, ${sqlStr("/media/peace-hope/destinations/kabul.jpg")}, ${idx + 1}, true, now());`);
  });
  lines.push("");

  // Guides placeholders (legacy table — structure only)
  lines.push("delete from public.guides;");
  const guides = [
    { slug: "cultural-heritage-guide", name: "Cultural Heritage Guide", bio: "Specializes in historic cities, museums, and Silk Road stories across Afghanistan.", langs: "English, Dari, Pashto" },
    { slug: "mountain-nature-guide", name: "Mountain & Nature Guide", bio: "Leads Bamyan, Band-e-Amir, Panjshir, and high-altitude journeys with safety-first pacing.", langs: "English, Dari" },
    { slug: "female-travel-guide", name: "Female Travel Guide", bio: "Supports women travelers and families with culturally respectful, well-planned day routes.", langs: "English, Dari" },
    { slug: "operations-guide", name: "Operations Guide", bio: "Coordinates transfers, overnight cities, and practical logistics for group and private tours.", langs: "English, Dari, Pashto" },
  ];
  guides.forEach((g) => {
    lines.push(`insert into public.guides (slug, name_en, bio_en, languages, image_url, is_published, updated_at)
      values (${sqlStr(g.slug)}, ${sqlStr(g.name)}, ${sqlStr(g.bio)}, ${sqlStr(g.langs)}, ${sqlStr("/media/peace-hope/destinations/herat.jpg")}, true, now());`);
  });
  lines.push("");

  // Site settings about teaser + homepage-facing text
  const about =
    "Shah Foladi Travel Agency offers travelers the opportunity to visit Afghanistan with clear planning and local expertise. We are a local travel team based in Afghanistan. We work with travelers who want to explore the country in a safe, organized, and meaningful way. Our focus is simple: to make travel in Afghanistan clear, comfortable, and well planned without losing the real experience of being here.";
  lines.push(`update public.site_settings set
    about_teaser_en = ${sqlStr(about)},
    why_us = ${sqlJson([
      { title: "Expert Local Guides", body: "Knowledgeable guides who bring culture, history, and place to life." },
      { title: "Safety and Comfort", body: "Carefully planned routes, vetted stays, and attentive on-ground support." },
      { title: "Authentic Experiences", body: "Real hospitality, markets, landscapes, and everyday Afghan life." },
      { title: "Commitment to Sustainability", body: "Respectful travel that supports communities and responsible tourism." },
    ])}::jsonb,
    testimonials = ${sqlJson([
      { quote: "Our Afghanistan cultural tour was unforgettable. The team handled transport, local guides, and security professionally. We explored Kabul, Bamiyan, and Herat with confidence.", name: "James", country: "UK" },
      { quote: "One of the best Afghanistan travel experiences we’ve had. The guides were knowledgeable about Afghan culture, history, and local traditions. Everything was well organized.", name: "Sofia", country: "Germany" },
      { quote: "Our Afghanistan guide made the journey smooth and enjoyable. From the mountains of Bamiyan to the streets of Kabul, we always felt supported and informed.", name: "Daniel", country: "Canada" },
      { quote: "Absolutely recommended. Excellent service, reliable transport, and authentic local experiences for anyone planning Afghanistan tourism.", name: "Maria", country: "Spain" },
    ])}::jsonb
  where id = 1;`);

  // Destinations: ensure published + richer summaries from inventory tone
  const destSummaries = {
    kabul: "Gardens of Babur, the National Museum, Bird Market, and sunset views from Bibi Mahroo Hill.",
    bamyan: "Valley of the Gods — Buddha niches, Band-e-Amir lakes, Shahr-e Gholghola, and the Red City of Zohak.",
    bamiyan: "Valley of the Gods — Buddha niches, Band-e-Amir lakes, Shahr-e Gholghola, and the Red City of Zohak.",
    herat: "An artistic historic city shaped by Persian culture — Citadel, Friday Mosque, and Musalla Complex.",
    kandahar: "One of Afghanistan’s oldest cities — Khirqa Sharif, Old City streets, and famous fruit markets.",
    panjshir: "A breathtaking valley of rivers, mountain views, and traditional villages.",
    "mazar-e-sharif": "Spiritual beauty and blue architecture — Blue Mosque, bazaars, and nearby Balkh ruins.",
    wakhan: "One of the world’s most remote corridors — Pamirs, Wakhi villages, and wild nature.",
    ghazni: "A city of empires — minarets, citadel, and ancient Islamic heritage.",
    ghor: "Remote history and nature — Minaret of Jam (UNESCO), valleys, and ancient sites.",
    badakhshan: "Mountains, rivers, and adventure along the Pamir Range and Panj River.",
    nuristan: "A hidden green world of forests, mountain villages, and Pech Valley.",
    jalalabad: "Gardens, the Kabul River, and lively markets in a warm eastern city.",
    helmand: "Desert landscapes and ancient civilization — Helmand River and Bost Citadel.",
  };
  for (const [slug, summary] of Object.entries(destSummaries)) {
    lines.push(`update public.destinations set summary_en = ${sqlStr(summary)}, is_published = true, updated_at = now() where slug = ${sqlStr(slug)};`);
  }

  await fs.writeFile(SQL_OUT, lines.join("\n"));
  console.log("Wrote", SQL_OUT);
  console.log({ gallery: galleryRows.length, faqs: FAQS.length, articles: articles.length, upcoming: upcoming.length });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
