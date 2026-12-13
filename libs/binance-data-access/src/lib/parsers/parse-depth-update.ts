import type { BinanceDepthUpdate } from '@crypto-workspace/shared-types';
import { isNonNegativeDecimal, isPositiveDecimal } from './decimal';

function isPriceQuantityPair(value: unknown): value is [string, string] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    isPositiveDecimal(value[0]) &&
    isNonNegativeDecimal(value[1])
  );
}

export function parseDepthUpdate(
  message: unknown,
  symbol: string
): BinanceDepthUpdate | null {
  if (typeof message !== 'object' || message === null) return null;
  const normalizedSymbol = symbol.toUpperCase();
  if (!('e' in message && message.e === 'depthUpdate')) return null;
  if (!('E' in message && typeof message.E === 'number')) return null;
  if (!('s' in message && message.s === normalizedSymbol)) return null;
  if (!('U' in message && typeof message.U === 'number')) return null;
  if (!('u' in message && typeof message.u === 'number')) return null;
  if (
    !Number.isSafeInteger(message.E) ||
    !Number.isSafeInteger(message.U) ||
    !Number.isSafeInteger(message.u) ||
    message.E < 0 ||
    message.U < 0 ||
    message.u < message.U
  )
    return null;
  if (!('b' in message && Array.isArray(message.b))) return null;
  if (!('a' in message && Array.isArray(message.a))) return null;

  if (
    !message.b.every(isPriceQuantityPair) ||
    !message.a.every(isPriceQuantityPair)
  )
    return null;

  return {
    eventType: 'depthUpdate',
    eventTime: message.E,
    symbol: normalizedSymbol,
    firstUpdateId: message.U,
    finalUpdateId: message.u,
    bids: message.b,
    asks: message.a,
  };
}
