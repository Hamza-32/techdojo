"use client";

import { useEffect, useState } from "react";
import { Box, LogOut, Plus, RotateCcw, Save } from "lucide-react";
import ObjectPicker from "@/components/ObjectPicker";
import SceneCanvas from "@/components/SceneCanvas";
import type { PublicUser, SceneObject, SceneObjectKind, Vector3 } from "@/lib/types";

const COLORS = ["#2f7d67", "#c4513f", "#d7a642", "#477da8", "#7a5ea8"];
const HEIGHT_BY_KIND: Record<SceneObjectKind, number> = {
  cube: 0.55,
  sphere: 0.65,
  cylinder: 0.55,
  custom: 0
};

type EditorShellProps = {
  user: PublicUser;
  onSignOut: () => void;
};

export default function EditorShell({ user, onSignOut }: EditorShellProps) {
  const [objects, setObjects] = useState<SceneObject[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [status, setStatus] = useState("Scene ready");
  const [busy, setBusy] = useState(false);
  const [cameraResetKey, setCameraResetKey] = useState(0);

  useEffect(() => {
    let active = true;

    fetch("/api/scene")
      .then(async (response) => {
        const data = (await response.json()) as { objects?: SceneObject[]; error?: string };
        if (!active) return;
        if (!response.ok) {
          throw new Error(data.error || "Could not load scene.");
        }
        setObjects(data.objects || []);
        setStatus(`${data.objects?.length || 0} objects loaded`);
      })
      .catch((error) => {
        if (active) setStatus(error instanceof Error ? error.message : "Could not load scene.");
      });

    return () => {
      active = false;
    };
  }, []);

  function addObject(kind: SceneObjectKind) {
    setObjects((current) => [...current, createSceneObject(kind)]);
    setStatus("Object added");
    setPickerOpen(false);
  }

  function moveObject(id: string, position: Vector3) {
    setObjects((current) =>
      current.map((object) => (object.id === id ? { ...object, position } : object))
    );
  }

  async function saveScene() {
    setBusy(true);
    setStatus("Saving scene...");

    try {
      const response = await fetch("/api/scene", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objects })
      });
      const data = (await response.json()) as { objects?: SceneObject[]; error?: string };

      if (!response.ok) {
        throw new Error(data.error || "Could not save scene.");
      }

      setObjects(data.objects || objects);
      setStatus("Scene saved");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Could not save scene.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    onSignOut();
  }

  return (
    <main className="editor-shell">
      <header className="editor-toolbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <Box size={22} />
          </div>
          <div className="brand-copy">
            <strong>VR Scene Editor</strong>
            <span>{user.email}</span>
          </div>
        </div>

        <div className="toolbar-actions">
          <span className="object-count">{objects.length} objects</span>
          <button className="primary-button" type="button" onClick={() => setPickerOpen(true)}>
            <Plus size={18} />
            <span className="button-text">Add Objects</span>
          </button>
          <button className="secondary-button" disabled={busy} type="button" onClick={saveScene}>
            <Save size={18} />
            <span className="button-text">Save</span>
          </button>
          <button
            aria-label="Reset camera"
            className="icon-button"
            title="Reset camera"
            type="button"
            onClick={() => setCameraResetKey((key) => key + 1)}
          >
            <RotateCcw size={18} />
          </button>
          <button
            aria-label="Sign out"
            className="icon-button"
            title="Sign out"
            type="button"
            onClick={signOut}
          >
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <section className="scene-stage" aria-label="3D scene editor">
        <SceneCanvas
          objects={objects}
          resetKey={cameraResetKey}
          onMoveObject={moveObject}
        />
        <div className="scene-status" role="status">
          <strong>{busy ? "Saving" : "Status"}</strong>
          <span>{status}</span>
        </div>
      </section>

      {pickerOpen ? (
        <ObjectPicker onAdd={addObject} onClose={() => setPickerOpen(false)} />
      ) : null}
    </main>
  );
}

function createSceneObject(kind: SceneObjectKind): SceneObject {
  const x = randomCoordinate();
  const z = randomCoordinate();

  return {
    id: crypto.randomUUID(),
    kind,
    position: [x, HEIGHT_BY_KIND[kind], z],
    rotation: [0, round3(Math.random() * Math.PI), 0],
    scale: 1,
    color: COLORS[Math.floor(Math.random() * COLORS.length)]
  };
}

function randomCoordinate(): number {
  return round3(Math.random() * 7 - 3.5);
}

function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}
