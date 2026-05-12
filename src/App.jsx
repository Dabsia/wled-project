import React, { useState, useEffect } from 'react';
import WLEDConnector from './components/WLEDConnector';
import WLEDControls from './components/WLEDControls';
import { fetchState } from './api/wled';

function App() {
  const [ip, setIp] = useState(localStorage.getItem('wled_ip') || '');
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // 'online', 'offline'

  const handleConnect = async () => {
    if (!ip) return;
    setLoading(true);
    setStatus(null);
    try {
      const data = await fetchState(ip);
      setState(data.state);
      setStatus('online');
      localStorage.setItem('wled_ip', ip);
    } catch (error) {
      setStatus('offline');
      setState(null);
    } finally {
      setLoading(false);
    }
  };

  // Auto-connect on load if IP exists
  useEffect(() => {
    if (ip) {
      handleConnect();
    }
  }, []);

  return (
    <div className="App">
      {!state ? (
        <WLEDConnector 
          ip={ip} 
          setIp={setIp} 
          onConnect={handleConnect} 
          loading={loading} 
          status={status}
        />
      ) : (
        <WLEDControls 
          ip={ip} 
          state={state} 
          onUpdate={(newState) => setState(newState)} 
          onBack={() => setState(null)}
        />
      )}
    </div>
  );
}

export default App;
