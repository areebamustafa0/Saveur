import { Component, ErrorInfo, ReactNode } from 'react';
import { SaveurLockup } from './brand/SaveurMark';

interface Props {
  children: ReactNode;
}

interface State {
  failed: boolean;
}

/**
 * Last-resort production boundary. A broken recipe or browser edge case
 * should never leave the reader staring at a blank ivory page.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // A real deployment can replace this with Sentry or another error sink.
    console.error('Saveur render error', error, info);
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <main className="min-h-screen bg-paper text-ink grid place-items-center px-5">
        <div className="max-w-sm text-center">
          <div className="flex justify-center mb-6">
            <SaveurLockup size={42} />
          </div>
          <h1 className="font-display text-[28px] font-600 mb-3">Something went wrong</h1>
          <p className="text-[14.5px] leading-relaxed text-ink-3 mb-7">
            We couldn't open this part of Saveur. Your saved recipes and lists are still safe on this
            device.
          </p>
          <button type="button" onClick={() => window.location.reload()} className="btn-primary">
            Reload Saveur
          </button>
        </div>
      </main>
    );
  }
}