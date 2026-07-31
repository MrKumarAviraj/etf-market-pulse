"use client";

import { useEffect, useState } from "react";
import MarketPulse from "./components/MarketPulse";
import ETFCard from "./components/ETFCard";
import InsightBox from "./components/InsightBox";

interface ETFData {
  symbol: string;
  trend: "Strong Uptrend" | "Sideways" | "Downtrend" | string;
  rs: string;
  [key: string]: any; 
}

export default function Home() {
  const [etfs, setEtfs] = useState<ETFData[]>([]);
  // 1. Start completely empty to prevent server-side mismatches
  const [symbols, setSymbols] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false); 
  const [input, setInput] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // 2. Hydration: Lock down the state until localStorage is read
  useEffect(() => {
    const savedSymbols = localStorage.getItem("savedETFs");
    if (savedSymbols) {
      setSymbols(JSON.parse(savedSymbols));
    } else {
      const defaults = ["SPY", "QQQ", "XLK", "XLE", "XLF", "XLV", "TLT", "GLD", "EEM", "ARKK"];
      setSymbols(defaults);
      localStorage.setItem("savedETFs", JSON.stringify(defaults)); // Force defaults into memory
    }
    setIsLoaded(true); // Green light
  }, []);

  // 3. Block the fetch function if isLoaded is false
  useEffect(() => {
    async function fetchData() {
      if (!isLoaded || symbols.length === 0) return; 
      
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
  }, [symbols, isLoaded]); // Added isLoaded as a dependency

  const sortedETFs = [...etfs].sort((a, b) => {
    const trendScore: Record<string, number> = {
      "Strong Uptrend": 3,
      "Sideways": 2,
      "Downtrend": 1,
    };

    const trendA = trendScore[a.trend as keyof typeof trendScore] || 0;
    const trendB = trendScore[b.trend as keyof typeof trendScore] || 0;

    if (trendB !== trendA) {
      return trendB - trendA;
    }

    return parseFloat(b.rs) - parseFloat(a.rs);
  });

  const removeETF = (symbol: string) => {
    const updatedSymbols = symbols.filter((s) => s !== symbol);
    setSymbols(updatedSymbols);
    localStorage.setItem("savedETFs", JSON.stringify(updatedSymbols));
  };

  // Prevent UI flashing before data is ready
  if (!isLoaded) return <div className="p-6 text-white bg-gray-900 min-h-screen">Loading dashboard...</div>;

  return (
    <main className="min-h-screen bg-gray-900 text-white p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold mb-4">ETF Market Pulse</h1>

      <p className="text-xs text-gray-400 mb-4">
        Last updated: {lastUpdated || "Fetching data..."}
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
              const updatedSymbols = [...symbols, input];
              setSymbols(updatedSymbols);
              localStorage.setItem("savedETFs", JSON.stringify(updatedSymbols));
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
