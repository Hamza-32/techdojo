"use client";

import { FormEvent, useState } from "react";
import { Box, Check, Circle, Cylinder, Shapes, X } from "lucide-react";
import type { SceneObjectKind } from "@/lib/types";

const OPTIONS: Array<{
  kind: SceneObjectKind;
  label: string;
  detail: string;
  color: string;
}> = [
  { kind: "cube", label: "Cube", detail: "Box primitive", color: "#2f7d67" },
  { kind: "sphere", label: "Sphere", detail: "Round primitive", color: "#c4513f" },
  { kind: "cylinder", label: "Cylinder", detail: "Column primitive", color: "#d7a642" },
  { kind: "custom", label: "Custom", detail: "Grouped model", color: "#477da8" }
];

type ObjectPickerProps = {
  onAdd: (kind: SceneObjectKind) => void;
  onClose: () => void;
};

export default function ObjectPicker({ onAdd, onClose }: ObjectPickerProps) {
  const [selected, setSelected] = useState<SceneObjectKind>("cube");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onAdd(selected);
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <form
        className="object-modal"
        onMouseDown={(event) => event.stopPropagation()}
        onSubmit={handleSubmit}
      >
        <div className="modal-heading">
          <h2>Add Object</h2>
          <button aria-label="Close" className="icon-button" title="Close" type="button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="object-options">
          {OPTIONS.map((option) => (
            <label className="object-option" key={option.kind}>
              <input
                checked={selected === option.kind}
                name="object-kind"
                type="radio"
                value={option.kind}
                onChange={() => setSelected(option.kind)}
              />
              <span>
                <strong>{option.label}</strong>
                <span>{option.detail}</span>
              </span>
              <span
                aria-hidden="true"
                className="swatch"
                style={{ backgroundColor: option.color }}
              />
            </label>
          ))}
        </div>

        <div className="modal-actions">
          <button className="secondary-button" type="button" onClick={onClose}>
            <X size={18} />
            Cancel
          </button>
          <button className="primary-button" type="submit">
            <Check size={18} />
            Add
          </button>
        </div>
      </form>
    </div>
  );
}

export function ObjectKindIcon({ kind }: { kind: SceneObjectKind }) {
  if (kind === "sphere") return <Circle size={18} />;
  if (kind === "cylinder") return <Cylinder size={18} />;
  if (kind === "custom") return <Shapes size={18} />;
  return <Box size={18} />;
}
