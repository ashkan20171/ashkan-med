import React from 'react';
export default class ErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error, info) { console.error('Ashkan Med UI error:', error, info); }
  render() {
    if (this.state.hasError) return <main className="system-page"><section className="system-card"><span className="system-symbol">!</span><h1>مشکلی پیش آمد</h1><p>بارگذاری این بخش با خطا روبه‌رو شد. لطفاً دوباره تلاش کنید.</p><button className="btn btn-primary" onClick={() => window.location.reload()}>بارگذاری مجدد</button></section></main>;
    return this.props.children;
  }
}
