import { Component, type ErrorInfo, type ReactNode } from "react";
import { reportError } from "../services/sentry";

interface State {
  failed: boolean;
}

/** Last-resort screen: a render error anywhere below shows this instead of a blank page. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled render error", error, info.componentStack);
    reportError(error, info.componentStack); // to Sentry, when VITE_SENTRY_DSN is set
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ padding: "4rem 1.5rem", textAlign: "center", fontFamily: "system-ui, sans-serif" }}>
        <h1>Something went wrong</h1>
        <p>The page hit an unexpected error. Reloading usually fixes it.</p>
        <button onClick={() => window.location.assign("/dashboard")}>Reload the dashboard</button>
      </div>
    );
  }
}
