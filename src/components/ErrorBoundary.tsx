import React, { Component, type ErrorInfo } from "react";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("🔴 ErrorBoundary caught an error:", error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    // Reload halaman untuk reset WebGL context
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100vh",
              background: "#1a1a2e",
              color: "white",
              fontFamily: "Arial, sans-serif",
            }}
          >
            <h1 style={{ fontSize: "3rem", marginBottom: "1rem" }}>😵 Oops!</h1>
            <p
              style={{
                fontSize: "1.2rem",
                marginBottom: "2rem",
                color: "#ff6b6b",
              }}
            >
              Something went wrong with the game
            </p>
            <pre
              style={{
                background: "rgba(255,255,255,0.1)",
                padding: "1rem",
                borderRadius: "8px",
                maxWidth: "80%",
                overflow: "auto",
                marginBottom: "2rem",
              }}
            >
              {this.state.error?.message}
            </pre>
            <button
              onClick={this.handleReset}
              style={{
                padding: "1rem 2rem",
                fontSize: "1.2rem",
                background: "#4CAF50",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              🔄 Reload Game
            </button>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
