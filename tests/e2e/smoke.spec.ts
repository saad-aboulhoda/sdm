import { test, expect, _electron } from '@playwright/test';

test('launch app', async () => {
  const electronApp = await _electron.launch({ 
    args: ['.'],
    env: { ...process.env, NODE_ENV: 'production' }
  });
  
  electronApp.process().stdout?.on('data', data => console.log('MAIN:', data.toString()));
  electronApp.process().stderr?.on('data', data => console.error('MAIN ERROR:', data.toString()));
  
  console.log('APP PATH:', await electronApp.evaluate(({ app }) => app.getAppPath()));
  
  // Wait for the first window to open
  const window = await electronApp.waitForEvent('window');
  
  // Wait for window to load
  await window.waitForLoadState('load');
  
  // Check custom title bar text
  const titleBarText = window.locator('.title-bar span');
  await expect(titleBarText).toHaveText('SDM - Segmented Download Manager');
  
  // Check if main view is visible
  const sidebar = window.locator('nav'); // Sidebar has <nav> in it
  await expect(sidebar).toBeVisible();

  await electronApp.close();
});
