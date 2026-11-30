import type { Trail } from "~/constants/trail-detail";

export type TrailRow = {
  id: string;
  slug: string;
  name: string;
  city: string;
  activities: string[];
  difficulty: Trail["difficulty"];
  distance_km: number;
  duration_minutes: number;
  elevation_gain_m: number;
  route_type: string;
  description: string;
  rating: number;
  latitude: number | null;
  longitude: number | null;
  category: string;
  image_url: string | null;
  featured: boolean;
};

export const TRAIL_SELECT = "id, slug, name, city, activities, difficulty, distance_km, duration_minutes, elevation_gain_m, route_type, description, rating, latitude, longitude, category, image_url, featured";

function formatDuration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours ? `${hours} س${rest ? ` ${rest} د` : ""}` : `${rest} د`;
}

export function toTrail(row: TrailRow): Trail {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    location: row.city,
    activities: row.activities ?? [],
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude),
    category: row.category,
    imageUrl: row.image_url,
    featured: row.featured,
    difficulty: row.difficulty,
    distance: `${Number(row.distance_km).toFixed(1)} كم`,
    rating: Number(row.rating),
    completedAt: "",
    duration: formatDuration(row.duration_minutes),
    elevation: `${row.elevation_gain_m} م`,
    type: row.route_type,
    description: row.description,
  };
}
