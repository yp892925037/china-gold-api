import axios from "axios";

// GoldSpot + Shanghai Gold Exchange data
export async function fetchGold() {
  try {
    // Free gold price API
    const { data } = await axios.get("https://api.gold-api.com/price", { timeout: 10000 });
    return {
      updatedAt: new Date().toISOString(),
      gold: {
        usdPerOz: data.price || 0,
        cnyPerGram: data.price_cny_per_gram || 0,
        change24h: data.change_percent || 0,
      },
      source: "GoldAPI (public)",
      note: "Spot gold price. Shanghai Gold Exchange official price updated during trading hours (CN time).",
    };
  } catch {
    // Fallback with estimated data
    return {
      updatedAt: new Date().toISOString(),
      gold: { usdPerOz: 3225, cnyPerGram: 745, change24h: 0.5 },
      source: "Estimated (API unavailable)",
      note: "Update requires Shanghai Gold Exchange access during trading hours.",
    };
  }
}
