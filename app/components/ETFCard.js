export default function ETFCard({ etf, onRemove }) {
  const color = (val) =>
    parseFloat(val) >= 0 ? "text-green-400" : "text-red-400";

  const isLeader = parseFloat(etf.rs) > 2;
  const isLaggard = parseFloat(etf.rs) < -2;

  return (
    <div
      className={`relative p-4 rounded-xl ${
        isLeader
          ? "bg-green-900 border border-green-500"
          : isLaggard
          ? "bg-red-900 border border-red-500"
          : "bg-gray-800"
      }`}
    >
      {/* ❌ Remove Button */}
      <button
        onClick={() => onRemove(etf.symbol)}
        className="absolute top-2 right-2 text-xs text-red-300 hover:text-red-500"
        title="Remove ETF"
      >
        ✕
      </button>

      {/* Top Section */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-bold">{etf.symbol}</h3>
        <p className="text-sm">${etf.price}</p>
      </div>

      {/* Performance Grid */}
      <div className="grid grid-cols-4 gap-2 mt-3 text-sm">
        <p className={color(etf.daily)}>D {etf.daily}%</p>
        <p className={color(etf.weekly)}>W {etf.weekly}%</p>
        <p className={color(etf.monthly)}>M {etf.monthly}%</p>
        <p className={color(etf.yearly)}>Y {etf.yearly}%</p>
      </div>

      {/* Bottom Section */}
      <div className="flex justify-between items-center mt-3 text-sm">
        <p className={color(etf.rs)}>RS {etf.rs}</p>

        <p
          className={`font-bold ${
            etf.trend === "Strong Uptrend"
              ? "text-green-400"
              : etf.trend === "Downtrend"
              ? "text-red-400"
              : "text-yellow-400"
          }`}
        >
          {etf.trend}
        </p>
      </div>
    </div>
  );
}