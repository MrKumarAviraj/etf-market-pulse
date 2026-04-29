"use client";

import { useEffect, useState } from "react";
import MarketPulse from "./components/MarketPulse";
import ETFCard from "./components/ETFCard";
import InsightBox from "./components/InsightBox";

export default function Home() {
  const [etfs, setEtfs] = useState([]);
  const [symbols, setSymbols] = useState([
    "SPY",
    "QQQ",
    "XLK",
    "XLE",
    "XLF",
    "XLV",
    "TLT",
    "GLD",
    "EEM",
    "ARKK",
  ]);
  const [input, setInput] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // ✅ FETCH DATA + AUTO REFRESH
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch(`/api/etf?symbols=${symbols.join(",")}`);
        const data = await res.json();
        setEtfs(data);

        // ✅ Correct place to update time
        setLastUpdated(new Date().toLocaleTimeString());
      } catch (err) {
        console.error("Fetch error:", err);
      }
    }

    fetchData();

    const interval = setInterval(fetchData, 30000);

    return () => clearInterval(interval);
  }, [symbols]);

  // ✅ SORTING
  const sortedETFs = [...etfs].sort((a, b) => {
    const trendScore = {
      "Strong Uptrend": 3,
      "Sideways": 2,
      "Downtrend": 1,
    };

    const trendA = trendScore[a.trend] || 0;
    const trendB = trendScore[b.trend] || 0;

    if (trendB !== trendA) {
      return trendB - trendA;
    }

    return parseFloat(b.rs) - parseFloat(a.rs);
  });

  // ✅ REMOVE ETF
  const removeETF = (symbol) => {
    setSymbols(symbols.filter((s) => s !== symbol));
  };

  return (
    <main className="min-h-screen bg-gray-900 text-white p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">ETF Market Pulse</h1>

      {/* ✅ Last Updated */}
      <p className="text-xs text-gray-400 mb-4">
        Last updated: {lastUpdated || "Loading..."}
      </p>

      <MarketPulse etfs={etfs} />

      {/* ADD ETF */}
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

      {/* ETF GRID */}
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