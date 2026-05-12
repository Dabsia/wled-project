import React, { useState, useEffect } from 'react';
import { HexColorPicker } from "react-colorful";
import { Power, Sun, Palette, Wand2, ChevronLeft } from 'lucide-react';
import { togglePower, setBrightness, setColor, setEffect } from '../api/wled';

const WLEDControls = ({ ip, state, onUpdate, onBack }) => {
  const [color, setHexColor] = useState("#ffffff");
  const [effects, setEffects] = useState([]);

  useEffect(() => {
    // Convert current RGB to hex for picker
    if (state?.seg?.[0]?.col?.[0]) {
      const [r, g, b] = state.seg[0].col[0];
      const hex = "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
      setHexColor(hex);
    }
  }, [state]);

  const handlePower = async () => {
    const newState = await togglePower(ip, state.on);
    onUpdate(newState);
  };

  const handleBrightness = async (e) => {
    const bri = parseInt(e.target.value);
    const newState = await setBrightness(ip, bri);
    onUpdate(newState);
  };

  const handleColorChange = async (newHex) => {
    setHexColor(newHex);
    // Convert hex to RGB
    const r = parseInt(newHex.slice(1, 3), 16);
    const g = parseInt(newHex.slice(3, 5), 16);
    const b = parseInt(newHex.slice(5, 7), 16);
    const newState = await setColor(ip, r, g, b);
    onUpdate(newState);
  };

  const handleEffectChange = async (e) => {
    const fx = parseInt(e.target.value);
    const newState = await setEffect(ip, fx);
    onUpdate(newState);
  };

  return (
    <div className="glass-card" style={{ maxWidth: '400px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
          <ChevronLeft size={24} />
        </button>
        <h1 style={{ margin: 0, flex: 1 }}>Controls</h1>
      </div>

      <div className="controls-grid">
        <div className="control-item full-width" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Power size={20} color={state.on ? '#10b981' : '#ef4444'} />
            <span style={{ fontWeight: 500 }}>Power</span>
          </div>
          <button 
            className={`btn ${state.on ? 'btn-primary' : ''}`} 
            style={{ width: 'auto', padding: '0.5rem 1.5rem', background: state.on ? '#10b981' : 'rgba(255,255,255,0.1)' }}
            onClick={handlePower}
          >
            {state.on ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="control-item full-width">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Sun size={20} color="#fbbf24" />
            <span style={{ fontWeight: 500 }}>Brightness</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="255" 
            value={state.bri || 0} 
            onChange={handleBrightness}
          />
        </div>

        <div className="control-item full-width">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Palette size={20} color="#ec4899" />
            <span style={{ fontWeight: 500 }}>Color</span>
          </div>
          <div className="picker-container" style={{ display: 'flex', justifyContent: 'center' }}>
            <HexColorPicker color={color} onChange={handleColorChange} />
          </div>
        </div>

        <div className="control-item full-width">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Wand2 size={20} color="#8b5cf6" />
            <span style={{ fontWeight: 500 }}>Effect</span>
          </div>
          <select className="effect-select" value={state.seg?.[0]?.fx || 0} onChange={handleEffectChange}>
            <option value="0">Solid</option>
            <option value="1">Blink</option>
            <option value="2">Breathe</option>
            <option value="3">Wipe</option>
            <option value="9">Rainbow</option>
            <option value="20">Fire Flicker</option>
            <option value="42">Fireworks</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default WLEDControls;
