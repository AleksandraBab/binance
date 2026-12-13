import { Dashboard } from '@crypto-workspace/dashboard';
import { ErrorBoundary } from '@crypto-workspace/ui';

export function App() {
  return (
    <ErrorBoundary title="Dashboard">
      <Dashboard />
    </ErrorBoundary>
  );
}

export default App;
