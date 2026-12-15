"use client";

import { Component, type ReactNode } from "react";

/** Keeps one broken widget from breaking the whole page. */
export class WidgetBoundary extends Component<{ children: ReactNode; edit: boolean; name: string }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.error(`[builder] widget "${this.props.name}" failed`, error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return this.props.edit ? <div className="b-hint">“{this.props.name}” couldn’t be shown. Check its settings.</div> : null;
  }
}
