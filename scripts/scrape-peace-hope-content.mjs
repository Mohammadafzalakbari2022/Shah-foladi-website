/**
 * Scrape Peace Hope content pages into JSON for Shah Foladi seeding.
 * Rebrands "Peace Hope" → "Shah Foladi" in copy while keeping travel text intact.
 */
import fs from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "peace-hope-media", "scraped-content.json");

const PAGES = {
  services: "https://peacehope-af.com/afghanistan-tour-services/",
  destinations: "https://peacehope-af.com/afghanistan-destinations/",
  about: "https://peacehope-af.com/about-us-afghanistan-tours/",
  team: "https://peacehope-af.com/our-team/",
  faq: "https://peacehope-af.com/afghanistan-tour-faq/",
  gallery: "https://peacehope-af.com/afghanistan-tour-gallery/",
  articles: "https://peacehope-af.com/afghanistan-travel-article/",
  packagesIndex: "https://peacehope-af.com/afghanistan-tours-packages/",
  home: "https://peacehope-af.com/",
};

const PACKAGE_PAGES = [
  { slug: "kabul-bamyan-5-day", url: "https://peacehope-af.com/kabul-bamyan-5-day-tour/", days: 5, route: "Kabul • Bamyan" },
  { slug: "central-northern-7-day", url: "https://peacehope-af.com/central-northern-afghanistan-7-day-tour/", days: 7, route: "Kabul • Bamyan • Mazar-e-Sharif" },
  { slug: "central-afghanistan-9-day", url: "https://peacehope-af.com/central-afghanistan-9-day-tour/", days: 9, route: "Kabul • Bamyan • Ghor" },
  { slug: "central-western-10-day", url: "https://peacehope-af.com/10-day-central-western-afghanistan-expedition/", days: 10, route: "Kabul • Bamyan • Ghor • Herat" },
  { slug: "wakhan-pamir-14-day", url: "https://peacehope-af.com/wakhan-pamir-afghanistan-tour/", days: 14, route: "Wakhan • Pamir" },
  { slug: "complete-afghanistan-15-day", url: "https://peacehope-af.com/15-day-afghanistan-journey/", days: 15, route: "Nationwide" },
];

const UPCOMING_PAGES = [
  { slug: "june-2026-10-day", url: "https://peacehope-af.com/afghanistan-expedition-june-2026/", start: "2026-06-13", end: "2026-06-22", nights: 9, days: 10, badge: null, title: "13–22 June 2026 Afghanistan Tour" },
  { slug: "july-2026-7-day", url: "https://peacehope-af.com/afghanistan-tour-july-2026-discount/", start: "2026-07-05", end: "2026-07-11", nights: 6, days: 7, badge: "Discounted", title: "5–11 July 2026 Afghanistan Tour" },
  { slug: "august-2026-10-day", url: "https://peacehope-af.com/afghanistan-tour-august-2026/", start: "2026-08-06", end: "2026-08-15", nights: 9, days: 10, badge: null, title: "6–15 August 2026 Afghanistan Tour" },
  { slug: "september-2026-uzbek-afghan", url: "https://peacehope-af.com/uzbekistan-afghanistan-tour-september-2026/", start: "2026-09-04", end: "2026-09-17", nights: 13, days: 14, badge: "Special: Uzbekistan & Afghanistan", title: "4–17 September 2026 Uzbekistan & Afghanistan" },
  { slug: "september-2026-northern-pakistan", url: "https://peacehope-af.com/18-30-september-2026-northern-pakistan-tour/", start: "2026-09-18", end: "2026-09-30", nights: 12, days: 13, badge: "Special: Northern Pakistan", title: "18–30 September 2026 Northern Pakistan" },
  { slug: "september-2026-9-day", url: "https://peacehope-af.com/afghanistan-tour-september-2026/", start: "2026-09-19", end: "2026-09-27", nights: 8, days: 9, badge: null, title: "19–27 September 2026 Afghanistan Tour" },
  { slug: "october-2026-7-day", url: "https://peacehope-af.com/3-9-october-2026-6-nights-7-days/", start: "2026-10-03", end: "2026-10-09", nights: 6, days: 7, badge: null, title: "3–9 October 2026 Afghanistan Tour" },
  { slug: "october-2026-14-day", url: "https://peacehope-af.com/afghanistan-tour-october-2026-14-days/", start: "2026-10-10", end: "2026-10-23", nights: 13, days: 14, badge: null, title: "10–23 October 2026 Afghanistan Tour" },
  { slug: "october-2026-monkeyinc", url: "https://peacehope-af.com/monkeyinc-afghanistan-tour-october-2026/", start: "2026-10-17", end: "2026-10-26", nights: 9, days: 10, badge: "Partner group", title: "MonkeyInc Afghanistan Tour | 17–26 October 2026" },
];

function rebrand(text) {
  if (!text) return text;
  return text
    .replace(/Peace Hope Afghanistan Tours/gi, "Shah Foladi Travel Agency")
    .replace(/Peace Hope Tour Company/gi, "Shah Foladi Travel Agency")
    .replace(/Peace Hope/gi, "Shah Foladi")
    .replace(/peacehope-af\.com/gi, "shahfoladi.com")
    .replace(/info@peacehope-af\.com/gi, "hello@shahfoladi.com")
    .replace(/\+93\s*7800\s*43\s*738/g, "+93 700 000 000")
    .replace(/Daudzai business center,?\s*Kabul/gi, "Kabul, Afghanistan");
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8211;/g, "–")
    .replace(/&#8217;/g, "'")
    .replace(/&#8220;/g, '"')
    .replace(/&#8221;/g, '"')
    .replace(/&#038;/g, "&")
    .replace(/\s+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractImages(html) {
  const re = /https?:\/\/peacehope-af\.com\/wp-content\/uploads\/[^"'\\\s)]+/gi;
  const found = html.match(re) || [];
  return [...new Set(found.map((u) => u.replace(/&amp;/g, "&").split("?")[0].replace(/-\d+x\d+(?=\.[a-z0-9]+$)/i, "")))].filter(
    (u) => /\.(jpe?g|png|webp|avif)$/i.test(u) && !/logo|cropped|peacehop/i.test(u),
  );
}

function extractTitle(html) {
  const m = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  return m ? rebrand(stripTags(m[1])) : null;
}

function extractMetaDescription(html) {
  const m = html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)
    || html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  return m ? rebrand(m[1]) : null;
}

function extractDayBlocks(text) {
  const days = [];
  const re = /Day\s+(\d+)\s*[:.–-]?\s*([^\n]{0,120})\n([\s\S]*?)(?=\nDay\s+\d+\b|$)/gi;
  let m;
  while ((m = re.exec(text)) !== null) {
    days.push({
      day_number: Number(m[1]),
      title_en: rebrand(m[2].trim().replace(/\s+/g, " ")),
      body_en: rebrand(m[3].trim().slice(0, 2000)),
    });
  }
  return days;
}

function extractListAfter(text, heading) {
  const idx = text.toLowerCase().indexOf(heading.toLowerCase());
  if (idx < 0) return [];
  const slice = text.slice(idx, idx + 1200);
  const lines = slice.split("\n").map((l) => l.trim()).filter(Boolean);
  const items = [];
  for (const line of lines.slice(1)) {
    if (/^(what'?s not|who this|travel style|important|why travel|book now|day\s+\d+)/i.test(line)) break;
    if (line.length < 3 || line.length > 180) continue;
    if (/^#|^follow|^©/i.test(line)) continue;
    items.push(rebrand(line.replace(/^[-•*]\s*/, "")));
    if (items.length >= 12) break;
  }
  return items;
}

async function fetchHtml(url) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; ShahFoladiSync/1.0)" }, redirect: "follow" });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

async function scrapePackage(pkg) {
  try {
    const html = await fetchHtml(pkg.url);
    const text = rebrand(stripTags(html));
    const title = extractTitle(html) || pkg.slug;
    const meta = extractMetaDescription(html);
    const images = extractImages(html);
    const days = extractDayBlocks(text);
    const includes = extractListAfter(text, "What's Included") || extractListAfter(text, "What is Included");
    const excludes = extractListAfter(text, "What's Not Included") || extractListAfter(text, "What is Not Included");
    // Summary: first meaningful paragraph after title-ish content
    const paras = text.split("\n").map((p) => p.trim()).filter((p) => p.length > 60 && p.length < 400);
    const summary = meta || paras[0] || `${title} — curated Afghanistan journey.`;
    const description = paras.slice(0, 6).join("\n\n").slice(0, 4000);
    return {
      ...pkg,
      title_en: title.replace(/\s+/g, " ").trim(),
      summary_en: summary,
      description_en: description,
      includes,
      excludes,
      days,
      images,
      important_notes_en: (() => {
        const idx = text.toLowerCase().indexOf("important notes");
        if (idx < 0) return null;
        return text.slice(idx, idx + 800).split("\n").slice(0, 12).join("\n");
      })(),
      audience_en: (() => {
        const idx = text.toLowerCase().indexOf("who this trip");
        if (idx < 0) return null;
        return text.slice(idx, idx + 600).split("\n").slice(0, 10).join("\n");
      })(),
    };
  } catch (err) {
    return { ...pkg, error: err.message };
  }
}

async function scrapeUpcoming(u) {
  try {
    const html = await fetchHtml(u.url);
    const text = rebrand(stripTags(html));
    const meta = extractMetaDescription(html);
    const title = extractTitle(html) || u.title;
    const images = extractImages(html);
    const paras = text.split("\n").map((p) => p.trim()).filter((p) => p.length > 50 && p.length < 400);
    return {
      ...u,
      title_en: title,
      summary_en: meta || paras[0] || u.title,
      images,
      ok: true,
    };
  } catch (err) {
    return { ...u, summary_en: u.title, ok: false, error: err.message };
  }
}

async function scrapeFaq(html) {
  // Elementor / WP often uses accordion widgets — grab question-like headings + following text
  const text = rebrand(stripTags(html));
  const faqs = [];
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  for (let i = 0; i < lines.length; i++) {
    const q = lines[i];
    if (!/\?$/.test(q)) continue;
    if (q.length < 12 || q.length > 160) continue;
    if (/follow us|book a tour|privacy/i.test(q)) continue;
    const answerParts = [];
    for (let j = i + 1; j < Math.min(i + 8, lines.length); j++) {
      if (/\?$/.test(lines[j])) break;
      if (lines[j].length < 20) continue;
      answerParts.push(lines[j]);
      if (answerParts.join(" ").length > 80) break;
    }
    if (answerParts.length) {
      faqs.push({ question_en: q, answer_en: answerParts.join(" ").slice(0, 1200), category: "General" });
    }
  }
  // de-dupe
  const seen = new Set();
  return faqs.filter((f) => {
    const k = f.question_en.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

async function scrapeArticlesIndex(html) {
  const re = /href="(https:\/\/peacehope-af\.com\/[^"]+)"[^>]*>([^<]{10,120})</gi;
  const items = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    const url = m[1];
    const title = stripTags(m[2]);
    if (!/afghanistan|travel|visa|food|safe|geography|lifestyle|tips|wear/i.test(url + title)) continue;
    if (/contact|faq|destination|package|tour-|about|team|gallery|service/i.test(url)) continue;
    items.push({ url, title: rebrand(title) });
  }
  const uniq = [];
  const seen = new Set();
  for (const it of items) {
    if (seen.has(it.url)) continue;
    seen.add(it.url);
    uniq.push(it);
  }
  return uniq.slice(0, 12);
}

async function main() {
  const result = {
    scrapedAt: new Date().toISOString(),
    packages: [],
    upcoming: [],
    servicesPage: null,
    destinationsPage: null,
    aboutPage: null,
    faq: [],
    galleryImages: [],
    articles: [],
  };

  for (const pkg of PACKAGE_PAGES) {
    console.log("package", pkg.slug);
    result.packages.push(await scrapePackage(pkg));
  }

  for (const u of UPCOMING_PAGES) {
    console.log("upcoming", u.slug);
    result.upcoming.push(await scrapeUpcoming(u));
  }

  for (const [key, url] of Object.entries(PAGES)) {
    try {
      console.log("page", key);
      const html = await fetchHtml(url);
      const text = rebrand(stripTags(html));
      const images = extractImages(html);
      const block = {
        url,
        title: extractTitle(html),
        meta: extractMetaDescription(html),
        text: text.slice(0, 12000),
        images,
      };
      if (key === "faq") result.faq = await scrapeFaq(html);
      if (key === "gallery") result.galleryImages = images;
      if (key === "articles") {
        const links = await scrapeArticlesIndex(html);
        for (const link of links) {
          try {
            const aHtml = await fetchHtml(link.url);
            const aText = rebrand(stripTags(aHtml));
            const paras = aText.split("\n").map((p) => p.trim()).filter((p) => p.length > 40);
            result.articles.push({
              url: link.url,
              title_en: extractTitle(aHtml) || link.title,
              excerpt_en: extractMetaDescription(aHtml) || paras[0] || "",
              content_en: paras.slice(0, 40).join("\n\n").slice(0, 8000),
              images: extractImages(aHtml),
            });
          } catch (err) {
            result.articles.push({ url: link.url, title_en: link.title, error: err.message });
          }
        }
      }
      if (key === "services") result.servicesPage = block;
      if (key === "destinations") result.destinationsPage = block;
      if (key === "about") result.aboutPage = block;
      if (key === "home") result.homePage = block;
    } catch (err) {
      console.warn("FAIL", key, err.message);
    }
  }

  await fs.writeFile(OUT, JSON.stringify(result, null, 2));
  console.log("Wrote", OUT);
  console.log({
    packages: result.packages.length,
    upcoming: result.upcoming.length,
    faq: result.faq.length,
    gallery: result.galleryImages.length,
    articles: result.articles.length,
  });
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
