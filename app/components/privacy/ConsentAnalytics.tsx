"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

export default function ConsentAnalytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    const update = (event?: Event) => setAllowed((event as CustomEvent<string> | undefined)?.detail === "analytics" || localStorage.getItem("hrak-cookie-consent") === "analytics");
    update(); window.addEventListener("hrak-consent", update); return () => window.removeEventListener("hrak-consent", update);
  }, []);
  if (!measurementId || !allowed) return null;
  return <><Script src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`} strategy="afterInteractive" /><Script id="hrak-analytics" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${measurementId}',{anonymize_ip:true});`}</Script></>;
}
