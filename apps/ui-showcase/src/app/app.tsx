import { useState } from 'react';
import { Card, Panel, Select, StatusBadge } from '@crypto-workspace/ui';

const intervals = [
  { value: '1m', label: '1 minute' },
  { value: '5m', label: '5 minutes' },
  { value: '1h', label: '1 hour' },
] as const;
type Interval = (typeof intervals)[number]['value'];

export function App() {
  const [interval, setInterval] = useState<Interval>('1m');
  return (
    <main className="shell">
      <span className="eyebrow">CRYPTO PULSE</span>
      <h1 className="title">UI showcase</h1>
      <p className="subtitle">Shared components used across the workspace.</p>
      <section className="components" aria-label="UI components">
        <Panel
          title="Connection status"
          description="Available connection states:"
        >
          <div className="badges">
            <StatusBadge status="idle" />
            <StatusBadge status="connecting" />
            <StatusBadge status="connected" />
            <StatusBadge status="disconnected" />
            <StatusBadge status="error" />
          </div>
        </Panel>
        <Panel title="Select" description="A reusable, controlled select.">
          <div className="selectExample">
            <Select
              label="TIME INTERVAL"
              options={intervals}
              value={interval}
              onChange={setInterval}
            />
          </div>
        </Panel>
        <Card className="cardExample" aria-labelledby="card-example-title">
          <h2 className="cardExampleTitle" id="card-example-title">
            Card
          </h2>
          <p className="cardExampleDescription">
            A reusable surface for custom content.
          </p>
        </Card>
      </section>
    </main>
  );
}

export default App;
