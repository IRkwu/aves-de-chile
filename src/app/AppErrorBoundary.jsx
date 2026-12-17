import { Component } from 'react';
import { reportDiagnostic } from '../shared/lib/diagnostics.js';

export class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    reportDiagnostic('render-failure', {
      message: error instanceof Error ? error.message : String(error),
      componentStack: typeof info?.componentStack === 'string' ? info.componentStack : '',
    });
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    return (
      <div className="app-error-surface" role="alert">
        <h1>No pudimos mostrar la aplicación</h1>
        <p>
          Ocurrió un problema inesperado al renderizar la interfaz. Tus datos no se
          vieron afectados.
        </p>
        <button type="button" onClick={this.handleReload}>
          Recargar la aplicación
        </button>
      </div>
    );
  }
}