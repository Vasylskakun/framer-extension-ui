let targetSites = [];

// Load target sites from sites.json
fetch(chrome.runtime.getURL('sites.json'))
  .then(response => response.json())
  .then(data => {
    targetSites = data.targetSites;
  })
  .catch(error => {
    console.error('Error loading target sites:', error);
  });

// Listen for extension icon clicks
chrome.action.onClicked.addListener((tab) => {
  const currentUrl = new URL(tab.url);
  const isTargetSite = targetSites.some(site => {
    const siteUrl = new URL(site);
    return currentUrl.hostname === siteUrl.hostname;
  });

  if (isTargetSite) {
    // Execute content script
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: () => {
        // Send message to content script
        window.postMessage({ type: 'TRANSFORM_UI' }, '*');
      }
    }).catch(error => {
      console.error('Error executing script:', error);
    });
  } else {
    // Notify user that this site is not supported
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      function: () => {
        alert('This site is not supported by the UI Transformer extension.');
      }
    });
  }
});

// Function to be injected into the page
function transformUI() {
  // This function will be called by the content script
  window.postMessage({ type: 'TRANSFORM_UI' }, '*');
} 