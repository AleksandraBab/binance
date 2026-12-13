import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { Card } from '../card/card';
import styles from './error-boundary.module.css';

interface ErrorBoundaryProps {
  children: ReactNode;
  title: string;
  className?: string;
  resetKeys?: readonly unknown[];
  onReset?: () => void;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  failed: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(
      `Unable to render ${this.props.title}:`,
      error,
      info.componentStack
    );
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (!this.state.failed) return;

    const resetKeys = this.props.resetKeys ?? [];
    const prevKeys = prevProps.resetKeys ?? [];

    if (
      resetKeys.length !== prevKeys.length ||
      resetKeys.some((key, idx) => !Object.is(key, prevKeys[idx]))
    ) {
      this.reset();
    }
  }

  private reset = () => {
    this.props.onReset?.();
    this.setState({ failed: false });
  };

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;

    return (
      <Card
        className={`${styles.fallback} ${this.props.className ?? ''}`}
        role="alert"
      >
        <h3 className={styles.title}>{this.props.title} unavailable</h3>
        <p className={styles.description}>
          Something went wrong while displaying this section.
        </p>
        <button
          className={styles.button}
          type="button"
          onClick={this.reset}
        >
          Try again
        </button>
      </Card>
    );
  }
}