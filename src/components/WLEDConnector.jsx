import React from 'react';
import { Wifi, Search } from 'lucide-react';

const WLEDConnector = ({ ip, setIp, onConnect, loading, status }) => {
  return (
    <div className="glass-card">
      <h1>WLED Controller</h1>
      <div className="input-group">
        <label>Device IP or Hostname</label>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="e.g. 192.168.1.50 or wled.local"
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && onConnect()}
          />
        </div>
      </div>
      <button 
        className="btn btn-primary" 
        onClick={onConnect}
        disabled={loading}
      >
        {loading ? 'Connecting...' : (
          <>
            <Wifi size={18} />
            Connect to Device
          </>
        )}
      </button>
      {status && (
        <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.875rem' }}>
          <span className={`status-indicator ${status === 'online' ? 'status-online' : 'status-offline'}`}></span>
          {status === 'online' ? 'Connected' : 'Connection Failed'}
        </div>
      )}
    </div>
  );
};

export default WLEDConnector;
