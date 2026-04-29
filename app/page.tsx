"use client";

import { useEffect, useState } from "react";
import MarketPulse from "./components/MarketPulse";
import ETFCard from "./components/ETFCard";
import InsightBox from "./components/InsightBox";

// 1. Define the structure of your data
interface ETFData {
  symbol: string;
  trend: "Strong Uptrend" | "Sideways" | "Downtrend" | string;
  rs: string;
  [key: string]: any; // Allows for other properties your API might send
}

export default function Home() {
  // 2. Tell the state to expect an array of ETFData
  const [etfs, setEtfs] = useState<ETFData[]>([]);
  const [symbols, setSymbols] = useState([
    "SPY", "QQQ", "XLK", "XLE", "XLF", "XLV", "TLT", "GLD", "EEM", "ARKK",
  ]);
  const [input, setInput] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/etf?symbols=${symbols.join(",")}`);
        const data = await res.json();
        setEtfs(data);
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (err) {
        console.error("Fetch error:", err);
      }
    }
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, [symbols]);

  // 3. The Sorting Logic (Fixed)
  const sortedETFs = [...etfs].sort((a, b) => {
    // Mapping the score with an explicit type
    const trendScore: Record<string, number> = {
      "Strong Uptrend": 3,
      "Sideways": 2,
      "Downtrend": 1,
    };

    // Use type assertion to tell TS 'a.trend' is a valid key
    const trendA = trendScore[a.trend as keyof typeof trendScore] || 0;
    const trendB = trendScore[b.trend as keyof typeof trendScore] || 0;

    if (trendB !== trendA) {
      return trendB - trendA;
    }

    return parseFloat(b.rs) - parseFloat(a.rs);
  });

  const removeETF = (symbol: string) => {
    setSymbols(symbols.filter((s) => s !== symbol));
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">ETF Market Pulse</h1>

      <p className="text-xs text-gray-400 mb-4">
        Last updated: {lastUpdated || "Loading..."}
      </p>

      <MarketPulse etfs={etfs} />

      <div className="mb-4 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value.toUpperCase())}
          placeholder="Add ETF (e.g. DIA)"
          className="p-2 rounded bg-gray-800 text-white"
        />

        <button
          onClick={() => {
            if (input && !symbols.includes(input)) {
              setSymbols([...symbols, input]);
              setInput("");
            }
          }}
          className="bg-green-600 px-4 rounded"
        >
          Add
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sortedETFs.map((etf) => (
          <ETFCard
            key={etf.symbol}
            etf={etf}
            onRemove={removeETF}
          />
        ))}
      </div>

      <InsightBox etfs={etfs} />
    </main>
  );
}