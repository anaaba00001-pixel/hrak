alter table public.trails add column if not exists category text not null default 'mountain';
alter table public.trails add column if not exists image_url text;
alter table public.trails add column if not exists featured boolean not null default false;

insert into public.trails (
  slug, name, city, activities, difficulty, distance_km, duration_minutes,
  elevation_gain_m, route_type, description, latitude, longitude, rating,
  status, verification_source, category, image_url, featured
) values
('edge-of-the-world', 'مسار حافة العالم', 'الرياض', array['walking','camping'], 'Moderate', 7.8, 210, 310, 'Out & Back', 'مشي صحراوي فوق حواف طويق وإطلالات مفتوحة على السهل.', 24.9472, 45.9972, 4.9, 'published', 'روح السعودية', 'desert', null, true),
('alula-oasis', 'درب واحة العلا', 'العلا', array['walking','cycling','horseback'], 'Easy', 6.4, 120, 80, 'Point to Point', 'درب بين النخيل والتكوينات الصخرية في واحة العلا.', 26.6167, 37.9167, 4.9, 'published', 'روح السعودية', 'desert', 'https://acc-revamp.visitsaudi.com/content/dam/wvs/stories/alula-oasis-landscape.jpg', true),
('jabal-shada', 'مسار جبل شدا', 'الباحة', array['walking','camping'], 'Hard', 9.2, 300, 780, 'Loop', 'مسار جبلي بين التكوينات الجرانيتية والقرى التاريخية.', 19.8500, 41.3000, 4.8, 'published', 'إمارة منطقة الباحة', 'mountain', null, true),
('alsoudah-clouds', 'درب السودة والضباب', 'عسير', array['walking','cycling','camping'], 'Moderate', 8.0, 180, 420, 'Loop', 'درب مرتفع وسط غابات العرعر وإطلالات جبال السروات.', 18.2670, 42.3680, 4.8, 'published', 'روح السعودية', 'mountain', null, true),
('wadi-lajab', 'مسار وادي لجب', 'جازان', array['walking','camping'], 'Moderate', 5.5, 150, 190, 'Out & Back', 'ممر صخري ضيق تحيط به الجبال والمياه الجارية.', 17.6080, 42.9270, 4.7, 'published', 'روح السعودية', 'mountain', null, false),
('wadi-al-disah', 'درب وادي الديسة', 'تبوك', array['walking','camping','horseback'], 'Easy', 10.0, 210, 120, 'Point to Point', 'وادي واسع بين أعمدة صخرية ونخيل وينابيع شمال غرب المملكة.', 27.6170, 36.5000, 4.9, 'published', 'روح السعودية', 'desert', null, true),
('jeddah-red-sea', 'مغامرة البحر الأحمر', 'جدة', array['diving','swimming'], 'Moderate', 2.0, 180, 0, 'Point to Point', 'تجربة بحرية وغوص في مياه البحر الأحمر وشعابه المرجانية.', 21.6500, 39.0500, 4.8, 'published', 'روح السعودية', 'sea', null, true),
('neom-hismaa', 'درب جبال حِسمى', 'نيوم', array['walking','camping','horseback'], 'Moderate', 11.5, 270, 360, 'Loop', 'مغامرة صحراوية بين جبال حِسمى الرملية ومساراتها المفتوحة.', 28.4000, 35.0000, 4.7, 'published', 'روح السعودية', 'desert', null, false)
on conflict (slug) do update set
  name = excluded.name, city = excluded.city, activities = excluded.activities,
  difficulty = excluded.difficulty, distance_km = excluded.distance_km,
  duration_minutes = excluded.duration_minutes, elevation_gain_m = excluded.elevation_gain_m,
  route_type = excluded.route_type, description = excluded.description,
  latitude = excluded.latitude, longitude = excluded.longitude, rating = excluded.rating,
  verification_source = excluded.verification_source, category = excluded.category,
  image_url = excluded.image_url, featured = excluded.featured, status = 'published';

update public.trails set category = 'city', featured = true
where slug = 'wadi-hanifa-trail';

insert into public.events (trail_id, organizer_id, title, description, starts_at, capacity, status)
select t.id, (select id from auth.users order by created_at limit 1), seed.title, seed.description, now() + seed.offset_days * interval '1 day', seed.capacity, 'published'
from (values
  ('edge-of-the-world', 'مشي غروب حافة العالم', 'مشي جماعي وقت الغروب مع توقفات للتصوير وضيافة خفيفة.', 10, 36),
  ('alsoudah-clouds', 'تخييم السودة تحت الغيم', 'ليلة تخييم ومشي صباحي في مرتفعات عسير.', 18, 24),
  ('jeddah-red-sea', 'تجربة غوص البحر الأحمر', 'تجربة غوص للمبتدئين بإشراف مدربين وتجهيزات السلامة.', 24, 16),
  ('alula-oasis', 'جولة خيل في واحة العلا', 'جولة هادئة على ظهور الخيل بين الواحة والتكوينات الصخرية.', 30, 20)
) as seed(slug, title, description, offset_days, capacity)
join public.trails t on t.slug = seed.slug
where not exists (select 1 from public.events e where e.title = seed.title);
