-- File-relative CMS image URLs for provinces + destination highlights.
-- Images live in public/media/cms/ (deployed with the site). Run after deploying the code,
-- or apply with the Supabase CLI / dashboard SQL editor.

update public.destinations set image_url = '/media/cms/provinces/bamyan.jpg' where slug = 'bamyan';
update public.destinations set image_url = '/media/cms/provinces/ghazni.jpg' where slug = 'ghazni';
update public.destinations set image_url = '/media/cms/provinces/ghor.jpg' where slug = 'ghor';
update public.destinations set image_url = '/media/cms/provinces/helmand.jpg' where slug = 'helmand';
update public.destinations set image_url = '/media/cms/provinces/herat.jpg' where slug = 'herat';
update public.destinations set image_url = '/media/cms/provinces/kandahar.jpg' where slug = 'kandahar';
update public.destinations set image_url = '/media/cms/provinces/mazar-e-sharif.jpg' where slug = 'mazar-e-sharif';
update public.destinations set image_url = '/media/cms/provinces/nuristan.jpg' where slug = 'nuristan';
update public.destination_attractions set image_url = '/media/cms/highlights/ghor-1-minaret-of-jam.jpg' where destination_id = (select id from public.destinations where slug = 'ghor' limit 1) and title_en = 'Minaret of Jam';
update public.destination_attractions set image_url = '/media/cms/highlights/ghor-2-valleys.jpg' where destination_id = (select id from public.destinations where slug = 'ghor' limit 1) and title_en = 'Valleys';
update public.destination_attractions set image_url = '/media/cms/highlights/ghor-3-ancient-sites.jpg' where destination_id = (select id from public.destinations where slug = 'ghor' limit 1) and title_en = 'Ancient Sites';
update public.destination_attractions set image_url = '/media/cms/highlights/kabul-2-national-museum.jpg' where destination_id = (select id from public.destinations where slug = 'kabul' limit 1) and title_en = 'National Museum';
update public.destination_attractions set image_url = '/media/cms/highlights/kabul-4-big-flag-hill.jpg' where destination_id = (select id from public.destinations where slug = 'kabul' limit 1) and title_en = 'Big Flag Hill';
update public.destination_attractions set image_url = '/media/cms/highlights/ghazni-1-minarets.jpg' where destination_id = (select id from public.destinations where slug = 'ghazni' limit 1) and title_en = 'Minarets';
update public.destination_attractions set image_url = '/media/cms/highlights/ghazni-2-citadel.jpg' where destination_id = (select id from public.destinations where slug = 'ghazni' limit 1) and title_en = 'Citadel';
update public.destination_attractions set image_url = '/media/cms/highlights/ghazni-3-old-ruins.jpg' where destination_id = (select id from public.destinations where slug = 'ghazni' limit 1) and title_en = 'Old Ruins';
update public.destination_attractions set image_url = '/media/cms/highlights/bamyan-1-buddha-niches.jpg' where destination_id = (select id from public.destinations where slug = 'bamyan' limit 1) and title_en = 'Buddha Niches';
update public.destination_attractions set image_url = '/media/cms/highlights/bamyan-2-band-e-amir.jpg' where destination_id = (select id from public.destinations where slug = 'bamyan' limit 1) and title_en = 'Band-e-Amir';
update public.destination_attractions set image_url = '/media/cms/highlights/bamyan-3-shahr-e-gholghola.jpg' where destination_id = (select id from public.destinations where slug = 'bamyan' limit 1) and title_en = 'Shahr-e Gholghola';
update public.destination_attractions set image_url = '/media/cms/highlights/bamyan-4-red-city-zohak.jpg' where destination_id = (select id from public.destinations where slug = 'bamyan' limit 1) and title_en = 'Red City (Zohak)';
update public.destination_attractions set image_url = '/media/cms/highlights/nuristan-1-forests.jpg' where destination_id = (select id from public.destinations where slug = 'nuristan' limit 1) and title_en = 'Forests';
update public.destination_attractions set image_url = '/media/cms/highlights/nuristan-2-mountain-villages.jpg' where destination_id = (select id from public.destinations where slug = 'nuristan' limit 1) and title_en = 'Mountain Villages';
update public.destination_attractions set image_url = '/media/cms/highlights/nuristan-3-pech-valley.jpg' where destination_id = (select id from public.destinations where slug = 'nuristan' limit 1) and title_en = 'Pech Valley';
update public.destination_attractions set image_url = '/media/cms/highlights/herat-1-herat-citadel.jpg' where destination_id = (select id from public.destinations where slug = 'herat' limit 1) and title_en = 'Herat Citadel';
update public.destination_attractions set image_url = '/media/cms/highlights/herat-2-friday-mosque.jpg' where destination_id = (select id from public.destinations where slug = 'herat' limit 1) and title_en = 'Friday Mosque';
update public.destination_attractions set image_url = '/media/cms/highlights/herat-3-musalla-complex.jpg' where destination_id = (select id from public.destinations where slug = 'herat' limit 1) and title_en = 'Musalla Complex';
update public.destination_attractions set image_url = '/media/cms/highlights/herat-3-herat-national-museum.jpg' where destination_id = (select id from public.destinations where slug = 'herat' limit 1) and title_en = 'Herat National Museum';
update public.destination_attractions set image_url = '/media/cms/highlights/helmand-1-helmand-river.jpg' where destination_id = (select id from public.destinations where slug = 'helmand' limit 1) and title_en = 'Helmand River';
update public.destination_attractions set image_url = '/media/cms/highlights/helmand-2-bost-citadel.jpg' where destination_id = (select id from public.destinations where slug = 'helmand' limit 1) and title_en = 'Bost Citadel';
update public.destination_attractions set image_url = '/media/cms/highlights/helmand-3-desert-views.jpg' where destination_id = (select id from public.destinations where slug = 'helmand' limit 1) and title_en = 'Desert Views';
update public.destination_attractions set image_url = '/media/cms/highlights/kandahar-1-khirqa-sharif.jpg' where destination_id = (select id from public.destinations where slug = 'kandahar' limit 1) and title_en = 'Khirqa Sharif';
update public.destination_attractions set image_url = '/media/cms/highlights/kandahar-2-old-city.jpg' where destination_id = (select id from public.destinations where slug = 'kandahar' limit 1) and title_en = 'Old City';
update public.destination_attractions set image_url = '/media/cms/highlights/kandahar-3-fruit-markets.jpg' where destination_id = (select id from public.destinations where slug = 'kandahar' limit 1) and title_en = 'Fruit Markets';
update public.destination_attractions set image_url = '/media/cms/highlights/jalalabad-1-gardens.jpg' where destination_id = (select id from public.destinations where slug = 'jalalabad' limit 1) and title_en = 'Gardens';
update public.destination_attractions set image_url = '/media/cms/highlights/jalalabad-2-kabul-river.jpg' where destination_id = (select id from public.destinations where slug = 'jalalabad' limit 1) and title_en = 'Kabul River';
update public.destination_attractions set image_url = '/media/cms/highlights/jalalabad-3-markets.jpg' where destination_id = (select id from public.destinations where slug = 'jalalabad' limit 1) and title_en = 'Markets';
update public.destination_attractions set image_url = '/media/cms/highlights/mazar-e-sharif-1-blue-mosque.jpg' where destination_id = (select id from public.destinations where slug = 'mazar-e-sharif' limit 1) and title_en = 'Blue Mosque';
update public.destination_attractions set image_url = '/media/cms/highlights/mazar-e-sharif-2-bazaars.jpg' where destination_id = (select id from public.destinations where slug = 'mazar-e-sharif' limit 1) and title_en = 'Bazaars';
update public.destination_attractions set image_url = '/media/cms/highlights/mazar-e-sharif-3-balkh-ruins.jpg' where destination_id = (select id from public.destinations where slug = 'mazar-e-sharif' limit 1) and title_en = 'Balkh Ruins';
