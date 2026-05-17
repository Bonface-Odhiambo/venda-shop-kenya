"use client";

import { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class InstallPromptErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_error: Error): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    // Suppress HMR-related errors
    const suppressedPatterns = [
      "params.otherChunks is not iterable",
      "module factory is not available",
      "It might have been deleted in an HMR update",
    ];

    const shouldSuppress = suppressedPatterns.some((pattern) =>
      new RegExp(pattern, "i").test(error.message || error.toString())
    );

    if (!shouldSuppress) {
      console.error("InstallPrompt error:", error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      // Silently fail - don't show anything
      return null;
    }

    return this.props.children;
  }
}
