import { NextResponse } from "next/server";

const RATES_CACHE: { data: Record<string, number>; expiry: number } = { data: {}, expiry: 0 };

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const base = (searchParams.get("base") || "USD").toUpperCase();

  if (RATES_CACHE.expiry > Date.now() && RATES_CACHE.data) {
    return NextResponse.json({ base, rates: RATES_CACHE.data });
  }

  try {
    const res = await fetch(`https://api.frankfurter.app/latest?base=${base}`);
    if (!res.ok) throw new Error("Failed to fetch rates");
    const json = await res.json();
    RATES_CACHE.data = json.rates;
    RATES_CACHE.expiry = Date.now() + 3600000;
    return NextResponse.json({ base, rates: json.rates });
  } catch {
    if (Object.keys(RATES_CACHE.data).length > 0) {
      return NextResponse.json({ base, rates: RATES_CACHE.data, stale: true });
    }
    return NextResponse.json({ base, rates: {} });
  }
}
