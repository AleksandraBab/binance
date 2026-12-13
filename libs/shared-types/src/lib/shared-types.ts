export type ConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

export interface Trade {
  id: number;
  symbol: string;
  price: string;
  quantity: string;
  time: number;
  side: 'buy' | 'sell';
}

export interface OrderBookLevel {
  price: string;
  quantity: string;
  total: string;
}

export interface OrderBook {
  symbol: string;
  updateId: number;
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
}

export interface BinanceDepthUpdate {
  eventType: 'depthUpdate';
  eventTime: number;
  symbol: string;
  firstUpdateId: number;
  finalUpdateId: number;
  bids: Array<[string, string]>;
  asks: Array<[string, string]>;
}

export type CandleInterval = '1m' | '5m' | '15m' | '1h' | '4h' | '1d';

export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

export interface MarketTicker {
  lastPrice: string;
  priceChangePercent: string;
  high: string;
  low: string;
  volume: string;
}
