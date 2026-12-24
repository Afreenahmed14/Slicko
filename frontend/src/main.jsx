import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import { StoreProvider } from './context/StoreContext.jsx';
import './styles/foundation.css';
import './styles/header.css';
import './styles/products.css';
import './styles/footer.css';
import './styles/refresh.css'; // keep last: overrides earlier layers
import './styles/inner-luxury.css'; // scoped inner-page cinematic design tokens
import './styles/global-refresh.css'; // shared animations, image sizing and responsive polish
import './styles/fx3d.css';
import { initFx3d } from './utils/fx3d';

// Shows the error on screen instead of a blank white page if something breaks.
class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (!this.state.error) return this.props.children;
    return <div style={{ padding: 32, fontFamily: 'sans-serif' }}><h2>Something went wrong</h2><pre style={{ whiteSpace: 'pre-wrap' }}>{String(this.state.error?.stack || this.state.error)}</pre><button onClick={() => { localStorage.clear(); location.href = '/'; }}>Reset saved data and reload</button></div>;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary><BrowserRouter><StoreProvider><App /></StoreProvider></BrowserRouter></ErrorBoundary>
  </React.StrictMode>
);

initFx3d();
