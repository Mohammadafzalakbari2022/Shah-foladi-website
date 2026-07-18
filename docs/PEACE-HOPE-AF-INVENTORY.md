# Peace Hope AF — Site Inventory (Cherry-Pick List)

Source: [https://peacehope-af.com/](https://peacehope-af.com/)  
Audited: 18 July 2026  
Purpose: Feature / content / structure list only. Use this to cherry-pick what to add or reshape on Shah Foladi. **No Shah Foladi comparison** — only what Peace Hope has.

---

## 1. Global / site-wide

- [ ] Brand name + logo in header and footer
- [ ] Primary navigation (see §2)
- [ ] Mega / dropdown under **Tours** (Packages + Upcoming Tours)
- [ ] Mega / dropdown under **About** (About Us, Our Team, Galleries)
- [ ] Hero CTA: “Start Your Adventure” / “Book a Tour” / “Book a Tour Today”
- [ ] Sticky / repeated booking CTAs across pages
- [ ] Contact strip: phone, email, physical address
- [ ] Social follow block (“Follow us on social network”)
- [ ] Review / trust links (TripAdvisor, Google)
- [ ] Footer legal links: Privacy Policy, Terms of Service
- [ ] Copyright line
- [ ] WhatsApp contact (click-to-chat with business number)
- [ ] Site search (WordPress search exists; used for queries like “hotel”)
- [ ] SEO / structured data (Yoast: Open Graph, Twitter cards, Organization schema)
- [ ] English as primary language (no multi-language switcher visible)

**Contact details shown site-wide**

- Phone: `+93 7800 43 738`
- Email: `info@peacehope-af.com`
- Address: Daudzai Business Center, Kabul
- WhatsApp: `https://api.whatsapp.com/send?phone=93780043738`
- Facebook, Instagram, TikTok profiles
- TripAdvisor attraction page for the company

---

## 2. Main navigation structure

| Top item | Links to / contains |
|----------|---------------------|
| Home | `/` |
| Tours | Packages (6 fixed packages) + Upcoming Tours (dated group departures) |
| Destinations | `/afghanistan-destinations/` |
| Our Services | `/afghanistan-tour-services/` |
| About ▾ | About Us, Our Team, Galleries |
| Article | `/afghanistan-travel-article/` (blog index) |
| FAQ’s | `/afghanistan-tour-faq/` |
| Contact Us | `/contact-us-afghanistan-tours/` |

---

## 3. Homepage sections (top → bottom)

1. **Hero carousel** — multiple full-bleed slides with brand headline + supporting line + CTA (“Start Your Adventure”); prev/next + slide dots
2. **Packages grid** — “Peace Hope Packages” with cards (title, route chips, short blurb, Book Now); carousel arrows; “Contact For More Packages”
3. **About teaser** — “About Peace Hope” + short company intro + “Read More”
4. **Why choose us** — “Why Choose Peace Hope?” with bullets:
   - Expert Local Guides
   - Safety and Comfort
   - Authentic Experiences
   - Commitment to Sustainability
5. **Reviews / social proof** — “Reviews from our clients” + TripAdvisor + Google links + invite to leave a review
6. **Services preview** — 4 service cards (Group & Private Tours, Custom Travel Planning, Transport & Local Guides, Travel Support & Supply) + “All Services”
7. **Gallery preview** — image carousel / paginated gallery strip
8. **Testimonials block** — “What Clients Think Of Peace Hope?”
9. **Social follow** — Facebook / Instagram / TikTok / WhatsApp-style follow links
10. **Footer CTA** — “Book a Tour Today” + phone + email + address + legal links

---

## 4. Tours — fixed packages (evergreen)

Listing lives under Tours nav / packages; each has a **dedicated detail page**.

| Package | Route summary | Detail URL slug |
|---------|---------------|-----------------|
| 5-Day Kabul & Bamyan Experience | Kabul • Bamyan | `/kabul-bamyan-5-day-tour/` |
| 7-Day Central & Northern Journey | Kabul • Bamyan • Mazar-e-Sharif | `/central-northern-afghanistan-7-day-tour/` |
| 9-Day Central Afghanistan Adventure | Kabul • Bamyan • Ghor | `/central-afghanistan-9-day-tour/` |
| 10-Day Central & Western Expedition | Kabul • Bamyan • Ghor • Herat | `/10-day-central-western-afghanistan-expedition/` |
| 14-Day Wakhan & Pamir Adventure | Wakhan • Pamir (+ related regions in title) | `/wakhan-pamir-afghanistan-tour/` |
| 15-Day Complete Afghanistan Journey | Nationwide (Kabul, Bamyan, Ghor, Kandahar, Herat, Ghazni, Mazar…) | `/15-day-afghanistan-journey/` |

Also: Tours index page `/afghanistan-tours-packages/`.

### 4.1 Package detail page template (same pattern on packages audited)

Each package page typically includes:

- [ ] Hero / title (e.g. “Afghanistan Tour Itinerary”)
- [ ] Subtitle (duration + theme: cultural / nature / heritage)
- [ ] **Upcoming Group Tours** callout (join group vs private; contact for dates)
- [ ] **Important Notes** (flexibility, safety, modest clothing)
- [ ] **Who This Trip Is For** (bullet audience list)
- [ ] **Travel Style** (type, pace, accommodation type, transport)
- [ ] **Why Travel With Us** (local-team pitch)
- [ ] **What’s Included** (airport transfers, private transport, guide, accommodation, entry fees, meals)
- [ ] **What’s Not Included** (international flights, visa, personal expenses)
- [ ] **Day-by-day itinerary** (Day 1…N with activities + overnight city)
- [ ] **Book Now** CTA

**Accommodation note (important):** There is **no standalone Hotels catalog**. Hotels/guesthouses appear only as *included accommodation* in tour style / itinerary (“clean local hotels”, overnight in each city).

---

## 5. Tours — upcoming / dated group departures

Separate from evergreen packages. Listed in Tours mega-menu and as dedicated pages:

| Departure | Notes |
|-----------|--------|
| 13–22 June 2026 \| 9N / 10D | `/afghanistan-expedition-june-2026/` |
| 5–11 July 2026 \| 6N / 7D | Discounted — `/afghanistan-tour-july-2026-discount/` |
| 6–15 August 2026 \| 9N / 10D | `/afghanistan-tour-august-2026/` |
| 4–17 September 2026 \| 13N / 14D | Special: Uzbekistan & Afghanistan — `/uzbekistan-afghanistan-tour-september-2026/` |
| 18–30 September 2026 \| 12N / 13D | Special: Northern Pakistan — `/18-30-september-2026-.../` |
| 19–27 September 2026 \| 8N / 9D | `/afghanistan-tour-september-2026/` |
| 3–9 October 2026 \| 6N / 7D | `/3-9-october-2026-6-nights-7-days/` |
| 10–23 October 2026 \| 14D / 13N | `/afghanistan-tour-october-2026-14-days/` |
| MonkeyInc Afghanistan Tour \| 17–26 Oct 2026 \| 10D / 9N | Branded partner/group tour page |

**Cherry-pick idea:** dated departures calendar + discount / special-trip badges + cross-border specials (Uzbekistan, Pakistan).

---

## 6. Destinations

Page: `/afghanistan-destinations/`  
Title theme: “Welcome to Unseen Afghanistan” + long intro about history, hospitality, 34 provinces.

### Destination regions covered (each with short intro + highlight attractions)

| Region | Sample attractions / highlights |
|--------|----------------------------------|
| **Kabul** | Gardens of Babur, National Museum, Bird Market, Bibi Mahroo Hill |
| **Bamyan – Valley of Gods** | Buddha Niches, Band-e-Amir, Shahr-e Gholghola, Red City (Zohak) |
| **Herat** | Herat Citadel, Friday Mosque, Musalla Complex |
| **Kandahar** | Khirqa Sharif, Old City, Fruit Markets |
| **Panjshir Valley** | Panjshir River, Mountain Views, Local Villages |
| **Mazar-e-Sharif** | Blue Mosque, Bazaars, Balkh Ruins |
| **Wakhan Corridor** | Pamir Mountains, Wakhi Villages, Wild Nature |
| **Ghazni** | Minarets, Citadel, Old Ruins |
| **Ghor** | Minaret of Jam (UNESCO), Valleys, Ancient Sites |
| **Badakhshan** | Pamir Range, Panj River, Wakhi Life |
| **Nuristan** | Forests, Mountain Villages, Pech Valley |
| **Jalalabad** | Gardens, Kabul River, Markets |
| **Helmand** | Helmand River, Bost Citadel, Desert Views |

Pattern per destination:

- [ ] Region heading + short description
- [ ] 3–4 attraction cards (name + one-line description)
- [ ] Imagery (photo-led layout)
- [ ] CTA to book a tour

**Not present:** separate hotel pages per destination; destination pages are **attraction / place** focused.

---

## 7. Our Services

Page: `/afghanistan-tour-services/`

### Positioning block

- Adventure Tours  
- Cultural Trips  
- Guided Travel  
- Full Packages  

### Service list

- [ ] Group & Private Tours  
- [ ] Custom Travel Planning  
- [ ] Transport & Local Guides  
- [ ] Package Tours  
- [ ] Travel Support & Coordination  
- [ ] **Female Guide Tours** (women-friendly / female guide offering)  
- [ ] Family Packages  

### Services page extras

- [ ] Testimonials framed as FAQ answers (named travelers + countries)
- [ ] SEO keyword cloud / travel keyword list at bottom
- [ ] Contact CTA

---

## 8. About (multi-page)

### 8.1 About Us — `/about-us-afghanistan-tours/`

- [ ] **Who We Are** — local Afghanistan-based team pitch  
- [ ] **Our Approach** — realistic planning, safe routes, balanced itineraries, genuine culture  
- [ ] **Local Team, Real Knowledge** — on-the-ground vs remote operators  
- [ ] Feature cards: Clear Communication, Well Planned Logistics, Experienced Local Guides, Full Journey Support  
- [ ] **Our Purpose** — respectful / responsible tourism, communities + visitors  
- [ ] **Where We Operate** — Kabul, Bamyan, Mazar, Herat, Ghor, Kandahar, other areas by conditions  
- [ ] **Working With Us** — group or private, step-by-step from first message  
- [ ] Mini FAQ on About page (experience years, 70+ countries, responsible tourism)

### 8.2 Our Team — `/our-team/`

Team roster with **photo + name + role + bio**:

| Name | Role |
|------|------|
| Samiullah Yousufzai | Owner / Founder (founded 2021) |
| Haji Mohammad | Tour Guide |
| Abdul Manan Mayar | Specialist (customer service) |
| Noorullah Mohmand | Logistic Expert |
| Nasibullah Samim | Tour Guide |
| Mohammad Omar Panah | Tour Guide & Operations Assistant |
| Faiqa Mohammadi | Tour Guide (female guide) |
| Usman Quraishi | Tour Guide |
| Hamid Nazami | Support Specialist |
| Ahmad Waris Rahmani | Team Support Member |
| Shakir Arabzada | Senior Driver |
| Nawid Arabzada | Driver |
| Riaz Mohammad | Driver |

**Roles covered:** Owner, Tour Guides (incl. female), Logistics, Customer service, Operations, Drivers, Support.

### 8.3 Galleries — `/afghanistan-tour-gallery/`

- [ ] Photo gallery of tour moments  
- [ ] Category / location filters: **Bamyan, Ghazni, Kabul, Mazar Sharif**  
- [ ] Lightbox-style viewing  

---

## 9. Articles / Blog

Index: `/afghanistan-travel-article/`  
Posts (6 published):

1. Lifestyle in Afghanistan: Culture, Traditions, Daily Life  
2. Afghan Food Guide for Travelers  
3. Afghanistan e-Visa Guide (2026)  
4. Travel Tips for Visiting Afghanistan  
5. Is It Safe to Travel to Afghanistan in 2026?  
6. Why Afghanistan’s Geography is So Unique  

Blog UI extras mentioned:

- [ ] Recent posts sidebar / list  
- [ ] Popular tags  
- [ ] Article cards with excerpt + link  

Topics covered: lifestyle, food, e-visa, packing/travel tips, safety, geography. (Nav also references “What to Wear” as a popular topic.)

---

## 10. FAQ

Page: `/afghanistan-tour-faq/`  
Accordion-style FAQ grouped into categories:

### General Travel

- Visa requirements + invitation letters  
- Safety / approved regions  
- Solo vs group travel  
- Who guides the tour  
- Accommodation type (hotels / guesthouses; city vs remote)  
- Transportation (private vehicles + drivers)  
- What’s included / not included in price  
- Best time to visit (spring Apr–Jun, autumn Sep–Oct)  
- Packing list  
- How to book (WhatsApp, email, contact form)  
- Custom itineraries  
- Operating regions  
- Internet / SIM  
- Payment / deposit  
- Food (Kabuli Pulao, Mantu, Ashak, Kebab, Bolani…)  
- Women travelers suitability  
- Currency (AFN) + ATMs limited (bring USD/EUR)  
- 24/7 support  

### Packages

- Choosing the right package  
- Combining packages  
- Fixed vs flexible dates  

### Services

- Book transport or guide only  
- Custom planning  

### About Us

- Years operating (6+)  
- International travelers (70+ nationalities)  

### Contact & Booking

- Response time (esp. WhatsApp)  
- Booking confirmation flow  

Plus CTA: “Contact Us For More Info”

---

## 11. Contact

Page: `/contact-us-afghanistan-tours/`

- [ ] Contact page heading  
- [ ] Contact form fields:
  - First & Last Name  
  - Phone Number  
  - Email Address  
  - Country  
  - Message  
- [ ] Submit (“Contact Us”)  
- [ ] Same phone / email / address / social / book CTA as footer  

---

## 12. Legal

- [ ] Privacy Policy — `/privacy-policy-2/`  
- [ ] Terms of Service — linked in footer  

---

## 13. Trust / social proof patterns

- [ ] TripAdvisor company review link  
- [ ] Google reviews link  
- [ ] Named client testimonials (James UK, Sofia Germany, Daniel Canada, Maria Spain, etc.)  
- [ ] Claims: 6+ years experience, travelers from 70+ countries  
- [ ] “Leave us a review” invitation  

---

## 14. Content / CMS model (how it’s managed)

Platform: **WordPress + Divi** (page-builder layout).

Implied content types to mirror in admin (for “managed the same way”):

| Content type | Examples on Peace Hope |
|--------------|------------------------|
| Fixed tour packages | 6 evergreen packages with full itinerary fields |
| Dated departures / upcoming tours | Calendar of group trips with dates, nights, badges (discount, special, cross-border) |
| Destinations | Regions + nested attractions (title, blurb, image) |
| Services | Service cards + optional female/family variants |
| About company | Long-form About page sections |
| Team members | Name, role, bio, photo |
| Gallery albums | Images tagged by location (Bamyan, Kabul, …) |
| Blog articles | Travel guides / tips / visa / safety |
| FAQ entries | Categorized Q&A |
| Contact submissions | Form leads |
| Site settings | Phone, email, address, social URLs, review URLs |
| Legal pages | Privacy, Terms |

---

## 15. Explicitly NOT found on Peace Hope

Useful so you don’t assume they exist:

- **No dedicated Hotels listing / hotel detail pages** (hotels only as accommodation inside tours)
- **No dedicated Guides listing page** separate from Our Team (guides appear on Team)
- **No multi-language switcher** (English only in UI)
- **No visible online payment checkout** (payment explained after booking; deposit model)
- **No interactive map / globe journey** on the public site
- **No public admin / traveler dashboard**
- Sitemap endpoints returned 500 at audit time (pages still reachable via nav / WP API)

---

## 16. Cherry-pick checklist (flat)

Use this as your pick list. Tick what you want on Shah Foladi later.

### Navigation & IA
- [ ] Tours mega-menu (Packages + Upcoming)
- [ ] Destinations as major nav item
- [ ] Services as major nav item
- [ ] About mega-menu (About / Team / Gallery)
- [ ] Articles / Blog
- [ ] FAQ
- [ ] Contact

### Homepage
- [ ] Multi-slide hero with CTA
- [ ] Package cards carousel
- [ ] About teaser
- [ ] Why choose us (4 pillars)
- [ ] Review links (TripAdvisor / Google)
- [ ] Services preview
- [ ] Gallery preview
- [ ] Testimonials
- [ ] Social follow + Book CTA footer

### Tours product model
- [ ] Evergreen packages with full day-by-day itinerary pages
- [ ] Included / excluded lists
- [ ] Travel style + audience + important notes blocks
- [ ] Upcoming dated group departures
- [ ] Discount / special / cross-border departure badges
- [ ] Book Now CTAs (WhatsApp / contact driven)

### Destinations
- [ ] Multi-region destinations page
- [ ] Attraction sub-cards per region
- [ ] Destination photography

### Services
- [ ] Group & private
- [ ] Custom planning
- [ ] Transport & guides
- [ ] Travel support
- [ ] Female guide tours
- [ ] Family packages

### About / people / media
- [ ] Rich About Us storytelling page
- [ ] Full team directory (owner, guides, logistics, drivers, support)
- [ ] Location-filtered photo gallery

### Content & trust
- [ ] Travel blog (visa, safety, food, tips, lifestyle)
- [ ] Large categorized FAQ
- [ ] Contact form (name, phone, email, country, message)
- [ ] WhatsApp-first contact
- [ ] Review platform links
- [ ] Privacy + Terms

### Admin / management feel
- [ ] CMS-manageable packages, departures, destinations, team, gallery, articles, FAQs, contact leads, site settings

---

## 17. Key URLs (quick reference)

| Area | URL |
|------|-----|
| Home | https://peacehope-af.com/ |
| Destinations | https://peacehope-af.com/afghanistan-destinations/ |
| Services | https://peacehope-af.com/afghanistan-tour-services/ |
| About | https://peacehope-af.com/about-us-afghanistan-tours/ |
| Team | https://peacehope-af.com/our-team/ |
| Gallery | https://peacehope-af.com/afghanistan-tour-gallery/ |
| Articles | https://peacehope-af.com/afghanistan-travel-article/ |
| FAQ | https://peacehope-af.com/afghanistan-tour-faq/ |
| Contact | https://peacehope-af.com/contact-us-afghanistan-tours/ |
| Tours index | https://peacehope-af.com/afghanistan-tours-packages/ |
| Sample package | https://peacehope-af.com/kabul-bamyan-5-day-tour/ |

---

*End of inventory. Reply with which checklist items to implement first.*
