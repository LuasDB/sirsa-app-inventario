import { useEffect, useRef, useState } from 'react';
import { searchTools } from '../api.js';

export default function ToolAutocomplete({
  value,
  onChange,
  onSelectTool,
  selectedTool,
  requireExisting = false,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (selectedTool && value === selectedTool.name) {
      setSuggestions([]);
      setOpen(false);
      return;
    }

    const handle = setTimeout(async () => {
      try {
        const results = await searchTools(value);
        setSuggestions(results);
        setOpen(results.length > 0);
      } catch {
        setSuggestions([]);
      }
    }, 250);

    return () => clearTimeout(handle);
  }, [value, selectedTool]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleInputChange(e) {
    onChange(e.target.value);
    if (selectedTool) onSelectTool(null);
  }

  function handlePick(tool) {
    onChange(tool.name);
    onSelectTool(tool);
    setOpen(false);
  }

  return (
    <div className="autocomplete" ref={containerRef}>
      <input
        type="text"
        placeholder="Ej. Martillo"
        value={value}
        onChange={handleInputChange}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        autoComplete="off"
        required
      />
      {open && (
        <ul className="suggestions">
          {suggestions.map((tool) => (
            <li key={tool._id} onClick={() => handlePick(tool)}>
              <span>{tool.name}</span>
              <span className="suggestion-qty">{tool.totalQuantity} en existencia</span>
            </li>
          ))}
        </ul>
      )}

      {value.trim() && !selectedTool && (
        <p className="hint hint-new">
          {requireExisting ? (
            'Selecciona una herramienta existente de la lista.'
          ) : (
            <>No existe todavía — se creará <strong>“{value.trim()}”</strong> como herramienta nueva.</>
          )}
        </p>
      )}
      {selectedTool && (
        <p className="hint hint-existing">
          {requireExisting ? (
            <>Disponibles: <strong>{selectedTool.totalQuantity}</strong>.</>
          ) : (
            <>Sumando a <strong>{selectedTool.name}</strong> ({selectedTool.totalQuantity} en existencia).</>
          )}
        </p>
      )}
    </div>
  );
}
