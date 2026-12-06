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
          className="flex h-full w-full flex-col items-center justify-center gap-4 rounded-2xl border border-white/[0.09] bg-[#18242C] p-8 text-center shadow-[0_16px_40px_rgba(0,0,0,0.35)]"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#2DD4BF]/30 bg-[#2DD4BF]/10 text-[#2DD4BF]">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="max-w-md space-y-1.5">
            <h3 className="font-display text-lg font-bold text-[#F8FAFC]">
              {this.props.sceneName} 3D View Unavailable
            </h3>
            <p className="text-sm text-[#94A3B8]">
              WebGL hardware acceleration encountered a hiccup ({this.state.errorMessage}). You can
              retry the 3D canvas or continue exploring all adventure cards below.
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex items-center gap-2 rounded-lg bg-[#3572EF] px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#2563EB] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2DD4BF]"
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
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl bg-[#131E26] text-[#94A3B8]">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-[#202F3A] border-t-[#2DD4BF]" />
      <p className="font-display text-sm font-semibold tracking-wide text-[#F8FAFC]">{label}</p>
    </div>
  );
}
