let isTransformed = false;
let originalContent = null;
let iframe = null;

// Listen for messages from background script
window.addEventListener('message', (event) => {
  if (event.data.type === 'TRANSFORM_UI') {
    injectDarkMode();
    injectFloatingPanel();
  }
});

function injectDarkMode() {
  if (document.getElementById('ui-transformer-dark-style')) return;
  const style = document.createElement('style');
  style.id = 'ui-transformer-dark-style';
  style.textContent = `
    :root {
      --background: #0f172a !important;
      --background-color: #0f172a !important;
      --surface: #1e293b !important;
      --card-bg: #1e293b !important;
      --text:rgb(202, 11, 145) !important;
      --color:rgb(15, 221, 8) !important;
      --primary: #3b82f6 !important;
      --secondary: #1e293b !important;
      --border: #334155 !important;
      --hover: #2d3748 !important;
    }
    html, body {
      background: var(--background) !important;
      color: var(--text) !important;
      transition: all 0.3s ease;
    }
 
    .grid-stack-item div div{
      background-color:rgb(33, 182, 52) !important;
      color: #ffffff !important;
    }
    .grid-stack-item div:hover{
      background-color:rgb(197, 94, 10) !important;
      color: #ffffff !important;
    }
    input, textarea, select {
      background: var(--surface) !important;
      color: var(--text) !important;
      border: 1px solid var(--border) !important;
      border-radius: 8px !important;
      padding: 10px 12px !important;
      transition: all 0.2s ease;
    }
    input:focus, textarea:focus, select:focus {
      border-color: var(--primary) !important;
      box-shadow: 0 0 0 2px rgba(50, 64, 88, 0.2) !important;
      outline: none !important;
    }
    button, .btn, [role="button"] {
      background: var(--surface) !important;
      color: var(--text) !important;
      border: 1px solid var(--border) !important;
      border-radius: 8px !important;
      padding: 10px 18px !important;
      font-weight: 500 !important;
      transition: all 0.2s ease !important;
      cursor: pointer !important;
    }
    button:hover, .btn:hover, [role="button"]:hover {
      background: var(--hover) !important;
      transform: translateY(-1px) !important;
    }
    a { 
      color: var(--primary) !important;
      text-decoration: none !important;
      transition: color 0.2s ease !important;
    }
    a:hover { 
      color: #60a5fa !important;
      text-decoration: underline !important;
    }
    .card, .panel, .box, .ant-card, .ant-card-body {
      background: var(--surface) !important;
      color: var(--text) !important;
      border-radius: 12px !important;
      border: 1px solid var(--border) !important;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
      transition: all 0.3s ease !important;
    }
    .card:hover, .panel:hover, .box:hover, .ant-card:hover, .ant-card-body:hover {
      transform: translateY(-2px) !important;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05) !important;
    }
  `;
  document.head.appendChild(style);
}

function injectFloatingPanel() {
  if (document.getElementById('ui-transformer-panel')) return;
  const panel = document.createElement('div');
  panel.id = 'ui-transformer-panel';
  panel.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    z-index: 999999;
    background: #1e293b;
    color:rgb(115, 139, 48);
    padding: 20px;
    border-radius: 16px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    font-family: system-ui, -apple-system, sans-serif;
    min-width: 280px;
    border: 1px solid #334155;
    backdrop-filter: blur(8px);
    transition: all 0.3s ease;
  `;
  panel.innerHTML = `
    <div style="display: flex; align-items: center; margin-bottom: 16px;">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style="margin-right: 12px;">
        <path d="M12 3V21M3 12H21" stroke="#3b82f6" stroke-width="2" stroke-linecap="round"/>
      </svg>
      <b style="font-size: 16px;">UI Transformer</b>
    </div>
    <div style="font-size: 14px; color: #94a3b8; margin-bottom: 16px;">
      Dark mode is active.<br>All functions remain usable.
    </div>
    <button id="ui-transformer-close" style="
      width: 100%;
      background: #3b82f6;
      color: white;
      border: none;
      padding: 10px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    ">Close Panel</button>
  `;
  document.body.appendChild(panel);

  const closeButton = document.getElementById('ui-transformer-close');
  closeButton.onmouseover = () => {
    closeButton.style.background = '#2563eb';
    closeButton.style.transform = 'translateY(-1px)';
  };
  closeButton.onmouseout = () => {
    closeButton.style.background = '#3b82f6';
    closeButton.style.transform = 'translateY(0)';
  };
  closeButton.onclick = () => {
    panel.style.opacity = '0';
    panel.style.transform = 'translateY(-10px)';
    setTimeout(() => panel.remove(), 300);
  };
}

function transformPage() {
  // Store original content
  originalContent = document.documentElement.cloneNode(true);

  // Create iframe
  iframe = document.createElement('iframe');
  iframe.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border: none;
    z-index: 999999;
    background-color: #1a1a1a;
  `;

  // Add iframe to page
  document.body.appendChild(iframe);

  // Get iframe document
  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

  // Copy and transform the content
  const transformedContent = transformContent(document);
  iframeDoc.open();
  iframeDoc.write(transformedContent);
  iframeDoc.close();

  // Set up event listeners for the iframe
  setupIframeEventListeners(iframe);

  // Hide original content
  document.body.style.visibility = 'hidden';

  isTransformed = true;
}

function transformContent(doc) {
  // Create a new document structure with dark theme
  const newDoc = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${doc.title}</title>
      <style>
        body {
          background-color: #1a1a1a;
          color: #ffffff;
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 20px;
        }
        * {
          box-sizing: border-box;
        }
        input, textarea, select {
          background-color: #2d2d2d;
          color: #ffffff;
          border: 1px solid #404040;
          padding: 8px;
          border-radius: 4px;
          width: 100%;
          margin: 5px 0;
        }
        button {
          background-color: #404040;
          color: #ffffff;
          border: none;
          padding: 8px 16px;
          border-radius: 4px;
          cursor: pointer;
          margin: 5px 0;
        }
        button:hover {
          background-color: #505050;
        }
        a {
          color: #66b3ff;
          text-decoration: none;
        }
        a:hover {
          color: #99ccff;
        }
        .container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 20px;
        }
        .header {
          background-color: #2d2d2d;
          padding: 15px;
          margin-bottom: 20px;
          border-radius: 4px;
        }
        .content {
          background-color: #2d2d2d;
          padding: 20px;
          border-radius: 4px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          ${extractHeader(doc)}
        </div>
        <div class="content">
          ${extractMainContent(doc)}
        </div>
      </div>
    </body>
    </html>
  `;

  return newDoc;
}

function extractHeader(doc) {
  const header = doc.querySelector('header') || doc.querySelector('nav') || doc.querySelector('.header') || doc.querySelector('.nav');
  if (header) {
    return header.outerHTML;
  }
  return '';
}

function extractMainContent(doc) {
  const mainContent = doc.querySelector('main') ||
    doc.querySelector('#main') ||
    doc.querySelector('.main') ||
    doc.querySelector('.content') ||
    doc.body;

  if (mainContent) {
    // Clone the content to avoid modifying the original
    const content = mainContent.cloneNode(true);

    // Remove scripts and style tags
    const scripts = content.getElementsByTagName('script');
    const styles = content.getElementsByTagName('style');
    while (scripts.length > 0) scripts[0].remove();
    while (styles.length > 0) styles[0].remove();

    return content.innerHTML;
  }
  return '';
}

function setupIframeEventListeners(iframe) {
  const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

  // Forward all clicks to the original page
  iframeDoc.addEventListener('click', (e) => {
    const target = e.target;
    const originalElement = findOriginalElement(target);

    if (originalElement) {
      e.preventDefault();
      originalElement.click();
    }
  });

  // Forward form submissions
  iframeDoc.addEventListener('submit', (e) => {
    const form = e.target;
    const originalForm = findOriginalElement(form);

    if (originalForm) {
      e.preventDefault();
      originalForm.submit();
    }
  });

  // Forward input changes
  iframeDoc.addEventListener('input', (e) => {
    const input = e.target;
    const originalInput = findOriginalElement(input);

    if (originalInput) {
      originalInput.value = input.value;
    }
  });
}

function findOriginalElement(iframeElement) {
  // Try to find the original element using various selectors
  const selectors = [
    `[data-original-id="${iframeElement.id}"]`,
    `[data-original-class="${iframeElement.className}"]`,
    `[data-original-name="${iframeElement.name}"]`,
    iframeElement.id ? `#${iframeElement.id}` : null,
    iframeElement.className ? `.${iframeElement.className.split(' ')[0]}` : null
  ].filter(Boolean);

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) return element;
  }

  return null;
}

function restoreOriginal() {
  if (iframe) {
    iframe.remove();
    document.body.style.visibility = 'visible';
    isTransformed = false;
  }
} 