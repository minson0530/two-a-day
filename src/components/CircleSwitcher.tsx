import type { Circle } from '../lib/types';

const ADD = '__add__';

interface Props {
  circles: Circle[];
  currentId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
}

export function CircleSwitcher({ circles, currentId, onSelect, onAdd }: Props) {
  return (
    <label className="switcher">
      <span className="visually-hidden">Current circle</span>
      <select
        className="select"
        value={currentId}
        onChange={(e) => (e.target.value === ADD ? onAdd() : onSelect(e.target.value))}
      >
        {circles.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
        <option value={ADD}>+ Start or join a circle</option>
      </select>
    </label>
  );
}
