import axios from 'axios';

const getBaseUrl = (ip) => {
  if (!ip) return null;
  // Ensure protocol
  const protocol = ip.startsWith('http') ? '' : 'http://';
  return `${protocol}${ip}/json`;
};

export const fetchState = async (ip) => {
  const url = getBaseUrl(ip);
  if (!url) return null;
  try {
    const response = await axios.get(url, { timeout: 3000 });
    return response.data;
  } catch (error) {
    console.error('Error fetching WLED state:', error);
    throw error;
  }
};

export const updateState = async (ip, state) => {
  const url = getBaseUrl(ip);
  if (!url) return null;
  try {
    const response = await axios.post(url, state, { timeout: 3000 });
    // WLED returns the full JSON object including 'state' if posted to /json
    // We return the state object specifically to keep App state consistent
    return response.data.state || response.data;
  } catch (error) {
    console.error('Error updating WLED state:', error);
    throw error;
  }
};

export const togglePower = async (ip, currentState) => {
  return updateState(ip, { on: !currentState });
};

export const setBrightness = async (ip, bri) => {
  return updateState(ip, { bri });
};

export const setColor = async (ip, r, g, b) => {
  return updateState(ip, { seg: [{ col: [[r, g, b]] }] });
};

export const setEffect = async (ip, fx) => {
  return updateState(ip, { seg: [{ fx }] });
};

export const setText = async (ip, tx) => {
  return updateState(ip, { seg: [{ tx }] });
};
