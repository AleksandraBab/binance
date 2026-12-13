import type { Trade } from '@crypto-workspace/shared-types';

export function parseTradeMessage(
  message: unknown,
  symbol: string
): Trade | null {
  if (typeof message !== 'object' || message === null) return null;
  if (
    !('e' in message && message.e === 'trade') ||
    !('s' in message && message.s === symbol) ||
    !(
      't' in message &&
      typeof message.t === 'number' &&
      Number.isSafeInteger(message.t) &&
      message.t >= 0
    ) ||
    !(
      'p' in message &&
      typeof message.p === 'string' &&
      /^(?:\d+)(?:\.\d+)?$/.test(message.p) &&
      Number(message.p) > 0 &&
      Number.isFinite(Number(message.p))
    ) ||
    !(
      'q' in message &&
      typeof message.q === 'string' &&
      /^(?:\d+)(?:\.\d+)?$/.test(message.q) &&
      Number(message.q) > 0 &&
      Number.isFinite(Number(message.q))
    ) ||
    !(
      'T' in message &&
      typeof message.T === 'number' &&
      Number.isSafeInteger(message.T) &&
      message.T >= 0 &&
      message.T <= 8_640_000_000_000_000
    ) ||
    !('m' in message && typeof message.m === 'boolean')
  )
    return null;

  return {
    id: message.t,
    symbol,
    price: message.p,
    quantity: message.q,
    time: message.T,
    side: message.m ? 'sell' : 'buy',
  };
}
