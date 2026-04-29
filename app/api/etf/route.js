function calculateEMA(prices, period) {
  const k = 2 / (period + 1);
  let ema = prices[0];

  for (let i = 1; i < prices.length; i++) {
    ema = prices[i] * k + ema * (1 - k);
  }

  return ema;
}
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const symbolsParam = searchParams.get("symbols");

  const symbols = symbolsParam
    ? symbolsParam.split(",")
    : ["SPY", "QQQ"]; // fallback


  try {
    const results = await Promise.all(
      symbols.map(async (symbol) => {
        const res = await fetch(
          `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=1y&interval=1d`

        );

        const data = await res.json();

        const result = data.chart.result?.[0];
        if (!result) return null;

        const prices = result.indicators.quote[0].close.filter(Boolean);

        const last = prices.length - 1;

        const current = prices[last];
        const prevDay = prices[last - 1];

        const prevWeek = prices[last - 5] || prices[0];
        const prevMonth = prices[last - 21] || prices[0];
        const prevYear = prices[0];
	
	const ema20 = calculateEMA(prices.slice(-20), 20);
	const ema50 = calculateEMA(prices.slice(-50), 50);
	const ema200 = calculateEMA(prices, 200);

	let trend = "Sideways";

	if (current > ema20 && current > ema50 && current > ema200) {
  	trend = "Strong Uptrend";
	} else if (current < ema20 && current < ema50 && current 	< ema200) {
  	trend = "Downtrend";
	}
        // Safety check
        if (!current || !prevDay) return null;

        const calc = (a, b) => (((a - b) / b) * 100).toFixed(2);

        return {
          symbol,
          price: current.toFixed(2),
          daily: calc(current, prevDay),
          weekly: calc(current, prevWeek),
          monthly: calc(current, prevMonth),
          yearly: calc(current, prevYear),
	  trend,
        };
      })
    );

    // Remove null values (if any API failed)
    const cleanResults = results.filter(Boolean);

    // Find SPY for Relative Strength
    const spy = cleanResults.find((e) => e.symbol === "SPY");

    // Add Relative Strength
    const finalResults = cleanResults.map((etf) => {
      const rs = spy
        ? (parseFloat(etf.monthly) - parseFloat(spy.monthly)).toFixed(2)
        : "0.00";

      return {
        ...etf,
        rs,
      };
    });

    return Response.json(finalResults);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to fetch ETF data" },
      { status: 500 }
    );
  }
}