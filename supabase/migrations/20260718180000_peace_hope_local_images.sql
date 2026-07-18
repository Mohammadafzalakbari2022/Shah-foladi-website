-- Point content images at locally hosted Peace Hope photography
update public.destinations set image_url = '/media/peace-hope/destinations/kabul.jpg' where slug = 'kabul';
update public.destinations set image_url = '/media/peace-hope/destinations/bamyan.jpg' where slug in ('bamyan', 'bamiyan');
update public.destinations set image_url = '/media/peace-hope/destinations/herat.jpg' where slug = 'herat';
update public.destinations set image_url = '/media/peace-hope/destinations/kandahar.jpg' where slug = 'kandahar';
update public.destinations set image_url = '/media/peace-hope/destinations/panjshir.jpg' where slug = 'panjshir';
update public.destinations set image_url = '/media/peace-hope/destinations/mazar-e-sharif.jpg' where slug in ('mazar-e-sharif', 'mazar-i-sharif');
update public.destinations set image_url = '/media/peace-hope/destinations/wakhan.jpg' where slug = 'wakhan';
update public.destinations set image_url = '/media/peace-hope/destinations/ghazni.jpg' where slug = 'ghazni';
update public.destinations set image_url = '/media/peace-hope/destinations/ghor.jpg' where slug = 'ghor';
update public.destinations set image_url = '/media/peace-hope/destinations/badakhshan.jpg' where slug = 'badakhshan';
update public.destinations set image_url = '/media/peace-hope/destinations/nuristan.jpg' where slug = 'nuristan';
update public.destinations set image_url = '/media/peace-hope/destinations/jalalabad.jpg' where slug in ('jalalabad', 'nangarhar');
update public.destinations set image_url = '/media/peace-hope/destinations/helmand.jpg' where slug = 'helmand';

update public.packages set image_url = '/media/peace-hope/packages/kabul-bamyan-5-day.jpg' where slug = 'kabul-bamyan-5-day';
update public.packages set image_url = '/media/peace-hope/packages/central-northern-7-day.jpg' where slug = 'central-northern-7-day';
update public.packages set image_url = '/media/peace-hope/packages/central-afghanistan-9-day.jpg' where slug = 'central-afghanistan-9-day';
update public.packages set image_url = '/media/peace-hope/packages/central-western-10-day.jpg' where slug = 'central-western-10-day';
update public.packages set image_url = '/media/peace-hope/packages/wakhan-pamir-14-day.jpg' where slug = 'wakhan-pamir-14-day';
update public.packages set image_url = '/media/peace-hope/packages/complete-afghanistan-15-day.jpg' where slug = 'complete-afghanistan-15-day';

update public.tour_departures set image_url = '/media/peace-hope/upcoming/june-2026-10-day.jpg' where slug = 'june-2026-10-day';
update public.tour_departures set image_url = '/media/peace-hope/upcoming/july-2026-7-day.jpg' where slug = 'july-2026-7-day';
update public.tour_departures set image_url = '/media/peace-hope/upcoming/august-2026-10-day.jpg' where slug = 'august-2026-10-day';
update public.tour_departures set image_url = '/media/peace-hope/upcoming/september-2026-cross-border.jpg' where slug = 'september-2026-cross-border';
update public.tour_departures set image_url = '/media/peace-hope/upcoming/october-2026-14-day.jpg' where slug = 'october-2026-14-day';

update public.hero_slides set image_url = '/media/peace-hope/hero/bamyan-highlands.jpg' where title_en ilike '%Bamyan%';
update public.hero_slides set image_url = '/media/peace-hope/hero/hospitality.jpg' where title_en ilike '%Hospitality%';
update public.hero_slides set image_url = '/media/peace-hope/hero/wonders.jpg' where title_en ilike '%Wonders%';
