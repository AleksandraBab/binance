import type { BinanceDepthUpdate } from '@crypto-workspace/shared-types';

function isPriceQuantityPair(value: unknown): value is [string, string] {
  if (!Array.isArray(value) || value.length !== 2) return false;
  return (
    typeof value[0] === 'string' &&
    /^(?:\d+)(?:\.\d+)?$/.test(value[0]) &&
    Number.isFinite(Number(value[0])) &&
    Number(value[0]) > 0 &&
    typeof value[1] === 'string' &&
    /^(?:\d+)(?:\.\d+)?$/.test(value[1]) &&
    Number.isFinite(Number(value[1]))
  );
}

export function parseDepthUpdate(
  message: unknown,
  symbol: string
): BinanceDepthUpdate | null {
  if (typeof message !== 'object' || message === null) return null;
  if (!('e' in message && message.e === 'depthUpdate')) return null;
  if (!('E' in message && typeof message.E === 'number')) return null;
  if (!('s' in message && message.s === symbol)) return null;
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

  const bids = message.b.filter(isPriceQuantityPair);
  const asks = message.a.filter(isPriceQuantityPair);
  if (bids.length !== message.b.length || asks.length !== message.a.length)
    return null;

  return {
    eventType: 'depthUpdate',
    eventTime: message.E,
    symbol,
    firstUpdateId: message.U,
    finalUpdateId: message.u,
    bids,
    asks,
  };
}
