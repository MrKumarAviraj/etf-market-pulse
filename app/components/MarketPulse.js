export default function MarketPulse({ etfs }) {
  if (!etfs || etfs.length === 0) {
    return (
      <div className="bg-gray-700 p-4 rounded-xl mb-6">
        Loading market data...
      </div>
    );
  }

  const getETF = (symbol) => etfs.find((e) => e.symbol === symbol);

  const QQQ = getETF("QQQ");
  const XLK = getETF("XLK");
  const TLT = getETF("TLT");

  let marketState = "Neutral";
  let color = "bg-yellow-600";
  let insight = "Market is mixed.";

  if (QQQ?.rs > 0 && XLK?.trend === "Strong Uptrend" && TLT?.rs < 0) {
    marketState = "RISK ON";
    color = "bg-green-600";
    insight = "Growth and tech are leading. Money flowing into risk assets.";
  } else if (TLT?.trend === "Strong Uptrend") {
    marketState = "RISK OFF";
    color = "bg-red-600";
    insight = "Bonds are strong. Market moving towards safety.";
  }

  return (
    <div className={`${color} p-4 rounded-xl mb-6`}>
      <h2 className="text-xl font-bold">Market: {marketState}</h2>
      <p className="mt-2">{insight}</p>
    </div>
  );
}