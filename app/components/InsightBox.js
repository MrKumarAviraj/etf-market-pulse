export default function InsightBox({ etfs }) {
  if (!etfs || etfs.length === 0) {
    return (
      <div className="bg-gray-700 p-4 rounded-xl mt-6">
        Loading insights...
      </div>
    );
  }

  // Sort by Relative Strength
  const sorted = [...etfs].sort(
    (a, b) => parseFloat(b.rs) - parseFloat(a.rs)
  );

  const leaders = sorted.slice(0, 3);
  const laggards = sorted.slice(-3);

  // Market tone detection
  const strongCount = etfs.filter(
    (e) => e.trend === "Strong Uptrend"
  ).length;

  const weakCount = etfs.filter(
    (e) => e.trend === "Downtrend"
  ).length;

  let marketTone = "mixed";
  if (strongCount > weakCount) marketTone = "bullish";
  if (weakCount > strongCount) marketTone = "bearish";

  return (
    <div className="bg-blue-600 p-4 rounded-xl mt-6">
      <h2 className="text-xl font-bold">AI Insight</h2>

      <p className="mt-2">
        Market tone is <strong>{marketTone}</strong>. 
        Leaders are{" "}
        <strong>
          {leaders.map((e) => e.symbol).join(", ")}
        </strong>
        , while laggards include{" "}
        <strong>
          {laggards.map((e) => e.symbol).join(", ")}
        </strong>.
      </p>

      <p className="mt-2">
        Strong trends detected in{" "}
        <strong>{strongCount}</strong> ETFs, while{" "}
        <strong>{weakCount}</strong> show weakness.
      </p>
    </div>
  );
}