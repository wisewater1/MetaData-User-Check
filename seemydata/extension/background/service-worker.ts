// Background service worker

import { getMetadataStats } from '../utils/storage';

// Update badge with metadata count
async function updateBadge() {
  try {
    // Check if chrome.action is available (might not be in some contexts)
    if (!chrome.action) {
      return;
    }

    const stats = await getMetadataStats();
    
    // Format badge text (limit to 4 characters for display)
    const badgeText = stats.total > 0 
      ? (stats.total > 9999 ? '9999+' : String(stats.total))
      : '';
    
    try {
      chrome.action.setBadgeText({ text: badgeText });
      chrome.action.setBadgeBackgroundColor({ color: '#667eea' });
    } catch (apiError: any) {
      // Ignore errors if extension context is invalidated
      if (apiError && apiError.message && !apiError.message.includes('Extension context invalidated')) {
        console.error('Error updating badge:', apiError);
      }
    }
  } catch (error: any) {
    // Ignore errors if extension context is invalidated
    if (error && error.message && !error.message.includes('Extension context invalidated')) {
      console.error('Error updating badge:', error);
    }
  }
}

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'update_badge') {
    updateBadge();
    sendResponse({ success: true });
  }
  return true;
});

// Initialize badge on startup
chrome.runtime.onStartup.addListener(() => {
  updateBadge();
});

chrome.runtime.onInstalled.addListener((details) => {
  updateBadge();
  
  // Show welcome notification only on install
  if (details.reason === 'install') {
    chrome.notifications.create({
      type: 'basic',
      iconUrl: chrome.runtime.getURL('assets/icons/icon48.png'),
      title: 'See My Data',
      message: 'Extension installed! Click the icon to see your metadata.',
    }).catch(console.error);
  }
  
  // Create context menu (only if it doesn't exist)
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: 'analyze-page',
      title: 'Analyze page metadata',
      contexts: ['page'],
    }).catch((error: any) => {
      // Ignore errors if menu already exists or context invalidated
      if (error && error.message && !error.message.includes('duplicate') && 
          !error.message.includes('Extension context invalidated')) {
        console.error('Error creating context menu:', error);
      }
    });
  });
});

// Periodic badge update using chrome.alarms (more reliable than setInterval in service workers)
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'updateBadge') {
    updateBadge();
  }
});

// Create alarm for periodic updates
chrome.alarms.create('updateBadge', { periodInMinutes: 1 });

// Also update immediately
updateBadge();

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'analyze-page' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'analyze_page' }).catch(console.error);
  }
});

