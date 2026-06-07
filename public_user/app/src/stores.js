import { writable } from 'svelte/store';

// Auth Stores
export const token = writable(localStorage.getItem('vibe_token') || null);
export const user = writable(null);

// Initialize user if token is present
token.subscribe(val => {
  if (val) {
    localStorage.setItem('vibe_token', val);
    // fetch current user info
    fetch('http://localhost:4000/api/auth/me', {
      headers: { 'Authorization': `Bearer ${val}` }
    })
    .then(res => {
      if (res.ok) return res.json();
      throw new Error('Invalid token');
    })
    .then(u => user.set(u))
    .catch(() => {
      localStorage.removeItem('vibe_token');
      token.set(null);
      user.set(null);
    });
  } else {
    localStorage.removeItem('vibe_token');
    user.set(null);
  }
});

// Player Stores
export const currentTrack = writable(null);
export const isPlaying = writable(false);
export const duration = writable(0);
export const currentTime = writable(0);
export const volume = writable(parseFloat(localStorage.getItem('vibe_volume') || '0.8'));

volume.subscribe(val => {
  localStorage.setItem('vibe_volume', val.toString());
});
