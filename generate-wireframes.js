const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

// Ensure the output directory exists
const outputDir = 'C:\\Users\\Rizal\\.gemini\\antigravity\\brain\\01501ce1-ab95-4807-8be4-0208a6ddda08\\artifacts';
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const wireframeCss = `
/* ================= WIREFRAME CSS OVERRIDES ================= */

/* Override CSS theme variables to force light mode monochrome wireframe */
:root, [data-theme="dark"], [data-theme="light"], html, body, *, *::before, *::after {
  --primary: #000000 !important;
  --primary-hover: #000000 !important;
  --primary-light: #f3f4f6 !important;
  --primary-gradient: none !important;
  --accent: #000000 !important;
  --accent-hover: #000000 !important;
  --success: #000000 !important;
  --success-light: #f3f4f6 !important;
  --warning: #000000 !important;
  --warning-light: #f3f4f6 !important;
  --danger: #000000 !important;
  --danger-light: #f3f4f6 !important;

  --bg-primary: #ffffff !important;
  --bg-secondary: #ffffff !important;
  --bg-card: #ffffff !important;
  --bg-card-hover: #e5e7eb !important;
  --bg-input: #ffffff !important;
  --bg-sidebar: #ffffff !important;

  --text-primary: #000000 !important;
  --text-secondary: #000000 !important;
  --text-muted: #000000 !important;

  --border: #000000 !important;
  --border-light: #000000 !important;

  --login-card-bg: #ffffff !important;
}

/* Remove all shadows, animations, transitions, and background gradients, and force black foreground */
*, *::before, *::after {
  box-shadow: none !important;
  text-shadow: none !important;
  background-image: none !important;
  transition: none !important;
  animation: none !important;
  color: #000000 !important;
  border-color: #000000 !important;
  outline-color: #000000 !important;
}

/* Force standard monospace/blueprint font and monochrome colors */
html, body {
  font-family: 'Courier New', Courier, monospace !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
  color: #000000 !important;
  filter: grayscale(100%) !important; /* Forces all colored emojis, icons, and elements to be black & white */
}

/* Base layouts are pure white background */
body, .layout, .main-content, .login-container, .modal-overlay {
  background-color: #ffffff !important;
  background: #ffffff !important;
}

/* Outlines for structural block elements */
.sidebar, .card, .table-container, table, th, td, 
.product-card, .cart-panel, .modal, .login-card {
  background-color: #ffffff !important;
  background: #ffffff !important;
  border: 2px solid #000000 !important;
  border-radius: 4px !important;
}

/* Structure headers get a light gray background */
thead, th, .sidebar-header, .modal-header, .cart-header, .nav-section-title, .nav-item.active {
  background-color: #f3f4f6 !important;
  background: #f3f4f6 !important;
  border-bottom: 2px solid #000000 !important;
}

/* Buttons look like wireframe boxes */
.btn {
  background-color: #ffffff !important;
  background: #ffffff !important;
  border: 2px solid #000000 !important;
  font-weight: bold !important;
  text-transform: uppercase !important;
  border-radius: 4px !important;
}
.btn:hover {
  background-color: #e5e7eb !important;
  background: #e5e7eb !important;
}

/* Inputs styling */
.input {
  border: 2px solid #000000 !important;
  background-color: #ffffff !important;
  background: #ffffff !important;
  border-radius: 4px !important;
}

/* Hide background blob decorations on login page */
.login-container::before, .login-container::after {
  display: none !important;
}

/* Placeholder for avatars, icons, logos (draw circle/square with an 'X' inside) */
.user-avatar, .logo-icon, .stat-icon, .sidebar-logo .logo-icon, .report-brand-icon, .report-kpi-icon, [class*="user-avatar"], [class*="logo-icon"], [class*="stat-icon"] {
  width: 48px !important;
  height: 48px !important;
  border: 2px solid #000000 !important;
  border-radius: 50% !important;
  background-color: #f3f4f6 !important;
  background: #f3f4f6 !important;
  color: transparent !important;
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex-shrink: 0 !important;
}
.user-avatar::before, .logo-icon::before, .stat-icon::before, .sidebar-logo .logo-icon::before, .report-brand-icon::before, .report-kpi-icon::before, [class*="user-avatar"]::before, [class*="logo-icon"]::before, [class*="stat-icon"]::before {
  content: "X" !important;
  color: #000000 !important;
  font-family: 'Courier New', Courier, monospace !important;
  font-size: 20px !important;
  font-weight: bold !important;
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  display: block !important;
}

/* Hide emoji glyphs inside icons/avatars to prevent color leakage and look schematic */
.nav-icon, .report-kpi-icon, .stat-icon, .user-avatar, [class*="nav-icon"], [class*="stat-icon"] {
  font-size: 0px !important;
  color: transparent !important;
}

/* Hide floating customization button */
#floating-config, .floating-config, .floating-config-btn, [class*="floating-config"], [class*="FloatingConfig"] {
  display: none !important;
}

/* Charts and reports wireframe bars */
.report-bar-track, [class*="-track"] {
  background-color: #f3f4f6 !important;
  background: #f3f4f6 !important;
  border: 2px solid #000000 !important;
  border-radius: 0px !important;
}
.report-bar-fill, [class*="-fill"] {
  background-color: #9ca3af !important;
  background: #9ca3af !important;
  border-top: 2px solid #000000 !important;
  border-radius: 0px !important;
}
.report-contrib-bar {
  background-color: #f3f4f6 !important;
  background: #f3f4f6 !important;
  border: 1px solid #000000 !important;
  border-radius: 0px !important;
}
.report-contrib-fill {
  background-color: #9ca3af !important;
  background: #9ca3af !important;
}

/* Grid lines for tables */
table {
  border-collapse: collapse !important;
}
th, td {
  border: 1px solid #000000 !important;
}

/* Badges wireframe styling */
.badge, [class*="badge-"] {
  background-color: #f3f4f6 !important;
  background: #f3f4f6 !important;
  color: #000000 !important;
  border: 1px solid #000000 !important;
}

/* Spinner indicator */
.spinner {
  border-color: #000000 !important;
  border-top-color: transparent !important;
}
`;

async function run() {
  console.log('Starting wireframe generation using Puppeteer...');
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1366, height: 768 }
  });

  const page = await browser.newPage();

  // Helper function to inject style and screenshot
  const takeScreenshot = async (name) => {
    console.log(`Forcing light mode and injecting wireframe styles for: ${name}`);
    await page.evaluate(() => {
      document.documentElement.setAttribute('data-theme', 'light');
      document.body.setAttribute('data-theme', 'light');
      localStorage.setItem('lawu-theme', 'light');
    });
    await page.addStyleTag({ content: wireframeCss });
    // Let style apply
    await new Promise(r => setTimeout(r, 500));
    const filePath = path.join(outputDir, `${name}.png`);
    await page.screenshot({ path: filePath, fullPage: false });
    console.log(`Saved screenshot to: ${filePath}`);
  };

  try {
    // 1. LOGIN PAGE
    console.log('Navigating to login page...');
    await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
    await takeScreenshot('login_wireframe');

    // Perform Login
    console.log('Logging in...');
    await page.type('#username', 'admin');
    await page.type('#password', 'admin123');
    await Promise.all([
      page.click('#login-button'),
      page.waitForNavigation({ waitUntil: 'networkidle2' })
    ]);

    // 2. DASHBOARD
    console.log('Navigating to dashboard...');
    // Wait for the stats card to load (indicating content fetched)
    await page.waitForSelector('.stat-value');
    await takeScreenshot('dashboard_wireframe');

    // 3. POS CASHIER
    console.log('Navigating to cashier (POS)...');
    await page.goto('http://localhost:3000/dashboard/cashier', { waitUntil: 'networkidle2' });
    await page.waitForSelector('.product-grid');
    await takeScreenshot('cashier_wireframe');

    // 4. DATA BARANG (PRODUCTS)
    console.log('Navigating to products management...');
    await page.goto('http://localhost:3000/dashboard/admin/products', { waitUntil: 'networkidle2' });
    await page.waitForSelector('table');
    await takeScreenshot('products_wireframe');

    // Open Add Product Modal
    console.log('Opening create product modal...');
    await page.click('#add-product-button');
    await page.waitForSelector('.modal');
    await takeScreenshot('products_modal_wireframe');

    // Close Modal
    console.log('Closing modal...');
    await page.click('.modal-close');
    await new Promise(r => setTimeout(r, 300)); // wait for fade out

    // 5. LAPORAN (REPORTS)
    console.log('Navigating to reports...');
    await page.goto('http://localhost:3000/dashboard/admin/reports', { waitUntil: 'networkidle2' });
    await page.waitForSelector('.report-table-card');
    await takeScreenshot('reports_wireframe');

    console.log('Finished capturing all wireframes successfully.');

  } catch (error) {
    console.error('Error during execution:', error);
  } finally {
    await browser.close();
    console.log('Browser closed.');
  }
}

run();
