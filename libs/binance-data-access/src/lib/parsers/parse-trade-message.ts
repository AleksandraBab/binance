import type { Trade } from '@crypto-workspace/shared-types';
import { isPositiveDecimal } from './decimal';

export function parseTradeMessage(
  message: unknown,
  symbol: string
): Trade | null {
  if (typeof message !== 'object' || message === null) return null;
  const normalizedSymbol = symbol.toUpperCase();
  if (
    !('e' in message && message.e === 'trade') ||
    !('s' in message && message.s === normalizedSymbol) ||
    !(
      't' in message &&
      typeof message.t === 'number' &&
      Number.isSafeInteger(message.t) &&
      message.t >= 0
    ) ||
    !('p' in message && isPositiveDecimal(message.p)) ||
    !('q' in message && isPositiveDecimal(message.q)) ||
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
    symbol: normalizedSymbol,
    price: message.p,
    quantity: message.q,
    time: message.T,
    side: message.m ? 'sell' : 'buy',
  };
}
