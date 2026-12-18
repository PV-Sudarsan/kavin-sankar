'use client';
import { Component, type ReactNode } from 'react';

/** If anything in the 3D world throws, drop to the flat view instead of blanking the page. */
export class WorldBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn('3D view failed, switching to flat view.', error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
