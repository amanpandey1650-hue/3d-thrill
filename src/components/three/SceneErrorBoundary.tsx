import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface Props {
  children: ReactNode;
  sceneName: string;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Wraps Three.js / R3F <Canvas> elements so WebGL or context errors fail gracefully
 * with a clean daylight retry UI instead of crashing the React tree.
 */
export class SceneErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || '3D WebGL context could not be initialized.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.sceneName}] 3D Render Error:`, error, info);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="flex h-full w-full flex-col items-center justify-center gap-4 rounded-2xl border border-[#E7E2D8] bg-white p-8 text-center shadow-[0_8px_30px_rgb(15,23,42,0.06)]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#CBE7E2] bg-[#EDF7F5] text-[#0F766E]">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="max-w-md space-y-1.5">
            <h3 className="font-display text-lg font-bold text-[#111827]">
              {this.props.sceneName} 3D View Unavailable
            </h3>
            <p className="text-sm text-[#475569]">
              WebGL hardware acceleration encountered a hiccup ({this.state.errorMessage}). You can
              retry the 3D canvas or continue exploring all adventure cards below.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#1F2937] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reload 3D Viewport
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export function CanvasLoadingFallback({ label }: { label: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl bg-[radial-gradient(ellipse_at_center,#E8F4F8_0%,#CEE6F2_100%)] text-[#475569]">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#94C5D8] border-t-[#0F766E]" />
      <p className="font-display text-sm font-semibold tracking-wide text-[#111827]">{label}</p>
    </div>
  );
}
