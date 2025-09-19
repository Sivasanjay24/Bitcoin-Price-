import React, { useState, useEffect } from "react";
import "./App.css";

const Spinner = () => (
  <div className="spinner-wrap">
    <div className="spinner"></div>
  </div>
);

const PriceCard = ({ currency, prevCurrency }) => {
  if (!currency) return null;

  let direction = "unchanged";
  if (prevCurrency && currency.rate_float > prevCurrency.rate_float) {
    direction = "up";
  } else if (prevCurrency && currency.rate_float < prevCurrency.rate_float) {
    direction = "down";
  }

  return (
    <div className="price-card">
      <div className="price-card-header">
        <div className="price-card-info">
          <div className="btc-badge">₿</div>
          <div className="price-card-text">
            <h3>{currency.description}</h3>
            <p className="muted">{currency.code}</p>
          </div>
        </div>
      </div>

      <div className="price-card-body">
        <p className="price-value">
          <span className="symbol">{currency.symbol}</span>
          {currency.rate_float.toFixed(2)}
        </p>

        <div className={`price-direction ${direction}`}>
          {direction === "up" ? "▲" : direction === "down" ? "▼" : "—"}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [btcData, setBtcData] = useState(null);
  const [prevBtcData, setPrevBtcData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const API_URL =
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,eur,gbp,inr";

  const fetchData = async () => {
    try {
      setError(null);
      const response = await fetch(API_URL);
      if (!response.ok)
        throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();

      const transformedData = {
        time: { updatedISO: new Date().toISOString() },
        bpi: {
          USD: {
            code: "USD",
            symbol: "$",
            rate: data.bitcoin.usd,
            description: "United States Dollar",
            rate_float: data.bitcoin.usd,
          },
          GBP: {
            code: "GBP",
            symbol: "£",
            rate: data.bitcoin.gbp,
            description: "British Pound Sterling",
            rate_float: data.bitcoin.gbp,
          },
          EUR: {
            code: "EUR",
            symbol: "€",
            rate: data.bitcoin.eur,
            description: "Euro",
            rate_float: data.bitcoin.eur,
          },
          INR: {
            code: "INR",
            symbol: "₹",
            rate: data.bitcoin.inr,
            description: "Indian Rupee",
            rate_float: data.bitcoin.inr,
          },
        },
      };

      setBtcData((currentData) => {
        setPrevBtcData(currentData);
        return transformedData;
      });
    } catch (e) {
      setError("Failed to fetch data.");
      console.error("Fetch error: ", e);
    }
  };

  const handleRefresh = async () => {
    setLoading(true);
    await fetchData();
    setLoading(false);
  };

  useEffect(() => {
    handleRefresh();
    const intervalId = setInterval(fetchData, 30000);
    return () => clearInterval(intervalId);
  }, []);

  const formatTime = (timeString) => {
    if (!timeString) return "N/A";
    try {
      return new Date(timeString).toLocaleString();
    } catch {
      return "Invalid Date";
    }
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <div>
            <h1>Bitcoin Price Tracker</h1>
            <p className="muted">Live prices from CoinGecko</p>
          </div>

          <button
            onClick={handleRefresh}
            disabled={loading}
            className={`refresh-btn ${loading ? "disabled" : ""}`}
            aria-busy={loading}
          >
            <span
              className={`refresh-dot ${loading ? "spin" : ""}`}
              aria-hidden="true"
            />
            <span>{loading ? "Refreshing…" : "Refresh"}</span>
          </button>
        </header>

        <main>
          {loading && !btcData ? (
            <Spinner />
          ) : error ? (
            <div className="error-box">
              <p>{error}</p>
            </div>
          ) : btcData ? (
            <div>
              <div className="grid">
                <PriceCard
                  currency={btcData.bpi.INR}
                  prevCurrency={prevBtcData?.bpi?.INR}
                />
                <PriceCard
                  currency={btcData.bpi.USD}
                  prevCurrency={prevBtcData?.bpi?.USD}
                />
                <PriceCard
                  currency={btcData.bpi.GBP}
                  prevCurrency={prevBtcData?.bpi?.GBP}
                />
                <PriceCard
                  currency={btcData.bpi.EUR}
                  prevCurrency={prevBtcData?.bpi?.EUR}
                />
              </div>

              <div className="last-updated">
                <p>Last Updated: {formatTime(btcData.time.updatedISO)}</p>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
