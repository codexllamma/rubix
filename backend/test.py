import yfinance as yf
import pandas as pd
import os

TICKERS = ["AAPL", "MSFT", "TSLA", "NVDA", "KO", "JPM", "XOM", "SPY"]

START = "2006-01-01"
END = "2024-12-31"

os.makedirs("ohlcv_data", exist_ok=True)

def download_ticker(ticker):
    print(f"\nDownloading {ticker}...")
    
    df = yf.download(
        ticker,
        start=START,
        end=END,
        interval="1d",
        auto_adjust=True
    ).reset_index()

    # Fix multi-index column issue
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.droplevel(0)

    df = df[["Date", "Open", "High", "Low", "Close", "Volume"]]

    path = f"ohlcv_data/{ticker}.csv"
    df.to_csv(path, index=False)
    print(f"Saved -> {path}")

    return df


all_data = {}
import yfinance as yf
import pandas as pd
import os

TICKERS = ["AAPL", "MSFT", "TSLA", "NVDA", "KO", "JPM", "XOM", "SPY"]
START = "2006-01-01"
END = "2024-12-31"

os.makedirs("ohlcv_data", exist_ok=True)

def download_ticker(ticker):
    print(f"\nDownloading {ticker}...")

    df = yf.download(
        ticker,
        start=START,
        end=END,
        interval="1d",
        auto_adjust=True,
        group_by='column'
    )

    # Flatten columns if multi-index
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)

    df = df.reset_index()

    df = df[["Date", "Open", "High", "Low", "Close", "Volume"]]

    path = f"ohlcv_data/{ticker}.csv"
    df.to_csv(path, index=False)
    print(f"Saved -> {path}")

for t in TICKERS:
    download_ticker(t)

print("\nAll CSVs saved inside 'ohlcv_data/'")

for t in TICKERS:
    all_data[t] = download_ticker(t)

print("\nAll CSVs saved inside 'ohlcv_data/' folder.")
