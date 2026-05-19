import { DatabaseZap, FlaskConical, Play, RefreshCw, ShieldCheck, Workflow } from "lucide-react";
import { BuilderPanel } from "@/features/builder/builder-panel";
import { EngineRoomPreview } from "@/features/engine-room/engine-room-preview";
import { GeneratedAppPreview } from "@/features/generated-app/generated-app-preview";

export function AppShell() {
  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <DatabaseZap size={21} />
          </span>
          <div>
            <h1>Rebolt Mini Runtime</h1>
            <p>Spec-first internal app runtime</p>
          </div>
        </div>
        <div className="toolbar">
          <button className="icon-button" type="button" aria-label="Refresh run">
            <RefreshCw size={18} />
          </button>
          <button className="secondary-button" type="button">
            <ShieldCheck size={17} />
            Validate
          </button>
          <button className="primary-button" type="button">
            <Play size={17} />
            Generate
          </button>
        </div>
      </header>

      <section className="workspace" aria-label="Rebolt runtime workspace">
        <BuilderPanel />
        <GeneratedAppPreview />
        <EngineRoomPreview />
      </section>

      <span hidden>
        <Workflow />
        <FlaskConical />
      </span>
    </main>
  );
}
