import { listen } from '@tauri-apps/api/event';
import { invoke } from '@tauri-apps/api/core';

const historyDiv = document.getElementById('history');
const MAX_ITEMS = 50;

// Reusable helper to add items and enforce the 50-item limit
function addClipboardItem(text: string) {
  if (!text || text.trim() === '') return;

  const item = document.createElement('div');
  item.className = 'item';
  item.textContent = text;

  // Click to copy the item back to clipboard
  item.onclick = async () => {
    await invoke('set_clipboard', { text });
  };

  historyDiv?.prepend(item);

  // Enforce history limit
  while (historyDiv && historyDiv.children.length > MAX_ITEMS) {
    historyDiv.removeChild(historyDiv.lastChild!);
  }
}

// 1. Grab whatever was copied before the app opened
invoke<string | null>('get_current_clipboard').then((text) => {
  if (text) {
    addClipboardItem(text);
  }
});

// 2. Listen for real-time updates while the app is running
listen<string>('clipboard-update', (event) => {
  addClipboardItem(event.payload);
});