# binance-data-access

`useBinanceConnection` connects to the selected Binance Spot trade stream and
exposes the socket status and recent trades. It validates messages, batches
updates every 150 ms, and retains at most 500 trades. Reconnection does not
backfill missed trades.

`useBinanceOrderBook` opens a diff-depth stream, buffers updates, and synchronizes
with a REST snapshot. It waits for a bridging update, validates update IDs,
removes zero quantities, and resynchronizes after gaps or invalid data. The
snapshot is limited to 1000 levels per side.

`useBinanceMarket` combines live kline and 24-hour ticker streams with up to 300
REST candles. Updates received while the history is loading are merged before
publication. Changing the pair or interval starts a fresh market connection.

The hooks retry failed connections with capped backoff and clean up sockets,
requests, and timers on pair changes or unmount. Each accepts a retry counter
to restart the connection explicitly.

Each stream has a 60-second inactivity watchdog. A timeout restarts the
affected connection; it may also occur during a quiet market or after browser
timer throttling. Candle and ticker updates are monitored independently. The
last connection error is exposed during automatic retries, and the trade hook
exposes a warning when data may have been lost. The warning remains until a
pair change or explicit retry; the feed does not backfill missing trades.
