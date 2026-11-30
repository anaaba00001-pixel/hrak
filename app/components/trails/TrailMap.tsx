import { MapPin } from "lucide-react";

export default function TrailMap({ latitude, longitude, name }: { latitude: number | null; longitude: number | null; name: string }) {
  if (latitude === null || longitude === null) {
    return <div className="rounded-xl border border-border bg-muted/40 p-5 text-center text-sm text-muted-foreground">لا تتوفر إحداثيات لهذا المسار بعد.</div>;
  }
  const delta = 0.018;
  const bbox = [longitude - delta, latitude - delta, longitude + delta, latitude + delta].join(",");
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${latitude}%2C${longitude}`;
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-muted">
      <iframe title={`خريطة ${name}`} src={src} className="h-56 w-full" loading="lazy" referrerPolicy="no-referrer" />
      <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
        <MapPin className="h-3.5 w-3.5 text-primary" />
        <span>{latitude.toFixed(5)}، {longitude.toFixed(5)}</span>
      </div>
    </div>
  );
}
