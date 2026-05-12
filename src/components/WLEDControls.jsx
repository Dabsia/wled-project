import React, { useState, useEffect } from 'react';
import { HexColorPicker } from "react-colorful";
import { Power, Sun, Palette, Wand2, ChevronLeft, Type } from 'lucide-react';
import { togglePower, setBrightness, setColor, setEffect, setText } from '../api/wled';

const WLEDControls = ({ ip, state, onUpdate, onBack }) => {
  const [color, setHexColor] = useState("#ffffff");
  const [localBri, setLocalBri] = useState(state.bri || 0);
  const [localFx, setLocalFx] = useState(state.seg?.[0]?.fx || 0);
  const [localText, setLocalText] = useState(state.seg?.[0]?.tx || "");
  const [localSx, setLocalSx] = useState(state.seg?.[0]?.sx || 128);
  const [localIx, setLocalIx] = useState(state.seg?.[0]?.ix || 128);
  const [isPowering, setIsPowering] = useState(false);

  useEffect(() => {
    // Convert current RGB to hex for picker
    if (state?.seg?.[0]?.col?.[0]) {
      const [r, g, b] = state.seg[0].col[0];
      const hex = "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
      setHexColor(hex);
    }
    // Sync local states with incoming state
    if (state.bri !== undefined) {
      setLocalBri(state.bri);
    }
    if (state.seg?.[0]?.fx !== undefined) {
      setLocalFx(state.seg[0].fx);
    }
    if (state.seg?.[0]?.tx !== undefined) {
      setLocalText(state.seg[0].tx);
    }
    if (state.seg?.[0]?.sx !== undefined) {
      setLocalSx(state.seg[0].sx);
    }
    if (state.seg?.[0]?.ix !== undefined) {
      setLocalIx(state.seg[0].ix);
    }
  }, [state]);

  const handlePower = async () => {
    if (isPowering) return;
    setIsPowering(true);
    try {
      const newState = await updateState(ip, { on: !state.on });
      if (newState) onUpdate(newState);
    } catch (err) {
      console.error("Power toggle failed", err);
    } finally {
      setIsPowering(false);
    }
  };

  const handleBrightnessChange = (e) => {
    setLocalBri(parseInt(e.target.value));
  };

  const handleBrightnessCommit = async (e) => {
    const bri = parseInt(e.target.value);
    try {
      const newState = await setBrightness(ip, bri);
      if (newState) onUpdate(newState);
    } catch (err) {}
  };

  const handleColorChange = async (newHex) => {
    setHexColor(newHex);
    // Convert hex to RGB
    const r = parseInt(newHex.slice(1, 3), 16);
    const g = parseInt(newHex.slice(3, 5), 16);
    const b = parseInt(newHex.slice(5, 7), 16);
    try {
      const newState = await setColor(ip, r, g, b);
      if (newState) onUpdate(newState);
    } catch (err) {}
  };

  const handleEffectChange = async (e) => {
    const fx = parseInt(e.target.value);
    setLocalFx(fx); // Immediate UI update
    try {
      const newState = await setEffect(ip, fx);
      if (newState) onUpdate(newState);
    } catch (err) {
      // Revert if failed
      setLocalFx(state.seg?.[0]?.fx || 0);
    }
  };

  const handleTextCommit = async () => {
    try {
      const newState = await setText(ip, localText);
      if (newState) onUpdate(newState);
    } catch (err) {}
  };

  const handleSpeedChange = (e) => {
    setLocalSx(parseInt(e.target.value));
  };

  const handleSpeedCommit = async (e) => {
    const sx = parseInt(e.target.value);
    try {
      const newState = await updateState(ip, { seg: [{ id: 0, sx }] });
      if (newState) onUpdate(newState);
    } catch (err) {}
  };

  const handleIntensityChange = (e) => {
    setLocalIx(parseInt(e.target.value));
  };

  const handleIntensityCommit = async (e) => {
    const ix = parseInt(e.target.value);
    try {
      const newState = await updateState(ip, { seg: [{ id: 0, ix }] });
      if (newState) onUpdate(newState);
    } catch (err) {}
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
            style={{ 
              width: 'auto', 
              padding: '0.5rem 1.5rem', 
              background: state.on ? '#10b981' : 'rgba(255,255,255,0.1)',
              opacity: isPowering ? 0.7 : 1,
              cursor: isPowering ? 'not-allowed' : 'pointer'
            }}
            onClick={handlePower}
            disabled={isPowering}
          >
            {isPowering ? '...' : (state.on ? 'ON' : 'OFF')}
          </button>
        </div>

        <div className="control-item full-width">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <Sun size={20} color="#fbbf24" />
            <span style={{ fontWeight: 500 }}>Brightness ({localBri})</span>
          </div>
          <input 
            type="range" 
            min="0" 
            max="255" 
            value={localBri} 
            onChange={handleBrightnessChange}
            onMouseUp={handleBrightnessCommit}
            onTouchEnd={handleBrightnessCommit}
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
          <select className="effect-select" value={localFx} onChange={handleEffectChange}>
            <optgroup label="Basic">
              <option value="0">Solid</option>
              <option value="1">Blink</option>
              <option value="2">Breathe</option>
              <option value="3">Wipe</option>
              <option value="4">Wipe Random</option>
              <option value="5">Random Colors</option>
            </optgroup>
            <optgroup label="Scanning">
              <option value="6">Scan</option>
              <option value="7">Scan Dual</option>
              <option value="8">Chase</option>
              <option value="9">Chase Random</option>
              <option value="10">Chase Rainbow</option>
              <option value="11">Running Lights</option>
            </optgroup>
            <optgroup label="Fire / Natural">
              <option value="12">Fire 2012</option>
              <option value="13">Fire 2018</option>
              <option value="14">Halloween Eyes</option>
              <option value="15">Meteor</option>
              <option value="16">Meteor Smooth</option>
            </optgroup>
            <optgroup label="Motion">
              <option value="17">Plasma</option>
              <option value="18">Ripple</option>
            </optgroup>
            <optgroup label="Rainbow">
              <option value="19">Rainbow</option>
              <option value="20">Rainbow Cycle</option>
              <option value="21">Rainbow Runner</option>
              <option value="22">Color Wipe Rainbow</option>
            </optgroup>
            <optgroup label="Twinkle / Sparkle">
              <option value="23">Colortwinkles</option>
              <option value="24">Twinkle</option>
              <option value="25">Twinkle Fox</option>
              <option value="26">Sparkle</option>
              <option value="27">Glitter</option>
              <option value="28">Snow</option>
            </optgroup>
            <optgroup label="Noise / Complex">
              <option value="29">Noise 1</option>
              <option value="30">Noise 2</option>
              <option value="31">Noise 3</option>
              <option value="32">Noise 4</option>
              <option value="33">Aurora</option>
              <option value="34">Colored Bursts</option>
              <option value="35">Oscillate</option>
              <option value="122">Scrolling Text</option>
            </optgroup>
          </select>
        </div>

        {localFx === 122 && (
          <div className="control-item full-width">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <Type size={20} color="#3b82f6" />
              <span style={{ fontWeight: 500 }}>Custom Text</span>
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <input 
                type="text" 
                value={localText} 
                onChange={(e) => setLocalText(e.target.value)}
                placeholder="Enter text..."
                style={{ flex: 1 }}
              />
              <button 
                className="btn btn-primary" 
                style={{ width: 'auto', padding: '0.5rem 1rem' }}
                onClick={handleTextCommit}
              >
                Set
              </button>
            </div>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Scroll Speed ({localSx})</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="255" 
              value={localSx} 
              onChange={handleSpeedChange}
              onMouseUp={handleSpeedCommit}
              onTouchEnd={handleSpeedCommit}
              style={{ marginBottom: '1.5rem' }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Vertical Position ({localIx})</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="255" 
              value={localIx} 
              onChange={handleIntensityChange}
              onMouseUp={handleIntensityCommit}
              onTouchEnd={handleIntensityCommit}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default WLEDControls;
