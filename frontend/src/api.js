import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Teams API
export const getTeams = async () => {
  const response = await api.get('/teams');
  return response.data;
};

export const getTeamSquad = async (teamId) => {
  const response = await api.get(`/teams/${teamId}/squad`);
  return response.data;
};

// Players API
export const getPlayers = async () => {
  const response = await api.get('/players');
  return response.data;
};

export const getCurrentPlayer = async () => {
  const response = await api.get('/players/current');
  return response.data;
};

export const getUnsoldPlayers = async () => {
  const response = await api.get('/players/unsold');
  return response.data;
};

// Auction API
export const placeBid = async (playerId, teamId) => {
  const response = await api.post('/auction/bid', { playerId, teamId });
  return response.data;
};

export const markUnsold = async (playerId) => {
  const response = await api.post('/auction/unsold', { playerId });
  return response.data;
};

export const finalizeSold = async (playerId) => {
  const response = await api.post('/auction/sold', { playerId });
  return response.data;
};

export const getAuctionHistory = async () => {
  const response = await api.get('/auction/history');
  return response.data;
};

export const resetSimulation = async () => {
  const response = await api.post('/auction/reset');
  return response.data;
};

export default api;
