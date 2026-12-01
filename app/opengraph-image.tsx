import { ImageResponse } from "next/og";

export const alt = "حَرَاك — اكتشف مغامرتك القادمة";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(<div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, color: "white", background: "linear-gradient(135deg,#17362d 0%,#27614d 55%,#b7653d 100%)", fontFamily: "sans-serif" }}><div style={{ fontSize: 34, color: "#e8b879" }}>FROM TRAIL TO ACHIEVEMENT</div><div style={{ fontSize: 110, fontWeight: 800, marginTop: 22 }}>HRAK</div><div style={{ fontSize: 42, marginTop: 20 }}>Saudi events, trails and an active community</div></div>, size);
}
