const { test, expect } = require('@playwright/test');

test.describe('Alerts Tests', () => {
  test('Probar alerta simple', async ({ page }) => {
    // Navegar a la página de alertas
    await page.goto('/alerts');
    await page.waitForLoadState('networkidle');
    
    // Esperar y hacer click en el botón de alerta simple
    const simpleAlertButton = page.locator('button#alertButton');
    await expect(simpleAlertButton).toBeVisible();
    
    // Configurar listener para la alerta
    page.once('dialog', dialog => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toContain('You clicked a button');
      dialog.accept();
    });
    
    // Click en el botón
    await simpleAlertButton.click();
    
    // Esperar a que se cierre la alerta
    await page.waitForTimeout(500);
    
    console.log('✓ Test de alerta simple completado');
  });

  test('Probar alerta con delay', async ({ page }) => {
    await page.goto('/alerts');
    await page.waitForLoadState('networkidle');
    
    // Buscar y hacer click en el botón de alerta con delay (5 segundos)
    const delayAlertButton = page.locator('button#timerAlertButton');
    await expect(delayAlertButton).toBeVisible();
    
    // Configurar listener para la alerta
    page.once('dialog', dialog => {
      expect(dialog.type()).toBe('alert');
      expect(dialog.message()).toContain('This alert appeared after 5 seconds');
      dialog.accept();
    });
    
    // Click en el botón
    await delayAlertButton.click();
    
    // Esperar a que aparezca la alerta (5 segundos + buffer)
    await page.waitForTimeout(6000);
    
    console.log('✓ Test de alerta con delay completado');
  });

  test('Probar alerta con prompt', async ({ page }) => {
    await page.goto('/alerts');
    await page.waitForLoadState('networkidle');
    
    // Buscar y hacer click en el botón de prompt
    const promptButton = page.locator('button#promtButton');
    await expect(promptButton).toBeVisible();
    
    // Configurar listener para el prompt
    page.once('dialog', dialog => {
      expect(dialog.type()).toBe('prompt');
      expect(dialog.message()).toContain('Please enter your name');
      
      // Responder al prompt
      dialog.type('Juan Pérez');
      dialog.accept();
    });
    
    // Click en el botón
    await promptButton.click();
    
    // Esperar a que se procese
    await page.waitForTimeout(1000);
    
    // Verificar que el nombre aparece en el resultado
    const resultText = await page.locator('#promptResult').textContent();
    expect(resultText).toContain('Juan Pérez');
    
    console.log('✓ Test de alerta con prompt completado');
  });

  test('Probar alerta de confirmación (OK)', async ({ page }) => {
    await page.goto('/alerts');
    await page.waitForLoadState('networkidle');
    
    // Buscar y hacer click en el botón de confirmación
    const confirmButton = page.locator('button#confirmButton');
    await expect(confirmButton).toBeVisible();
    
    // Configurar listener para la confirmación
    page.once('dialog', dialog => {
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toContain('Do you confirm action?');
      
      // Click OK
      dialog.accept();
    });
    
    // Click en el botón
    await confirmButton.click();
    
    // Esperar a que se procese
    await page.waitForTimeout(1000);
    
    // Verificar el resultado
    const resultText = await page.locator('#confirmResult').textContent();
    expect(resultText).toContain('Ok');
    
    console.log('✓ Test de alerta de confirmación (OK) completado');
  });

  test('Probar alerta de confirmación (Cancel)', async ({ page }) => {
    await page.goto('/alerts');
    await page.waitForLoadState('networkidle');
    
    // Buscar y hacer click en el botón de confirmación
    const confirmButton = page.locator('button#confirmButton');
    await expect(confirmButton).toBeVisible();
    
    // Configurar listener para la confirmación
    page.once('dialog', dialog => {
      expect(dialog.type()).toBe('confirm');
      
      // Click Cancel
      dialog.dismiss();
    });
    
    // Click en el botón
    await confirmButton.click();
    
    // Esperar a que se procese
    await page.waitForTimeout(1000);
    
    // Verificar el resultado
    const resultText = await page.locator('#confirmResult').textContent();
    expect(resultText).toContain('Cancel');
    
    console.log('✓ Test de alerta de confirmación (Cancel) completado');
  });

  test('Tomar screenshot de alertas', async ({ page }) => {
    await page.goto('/alerts');
    await page.waitForLoadState('networkidle');
    
    // Tomar screenshot de la página de alertas
    await page.screenshot({
      path: 'screenshots/alerts-page.png',
      fullPage: true
    });
    
    console.log('✓ Screenshot de página de alertas guardado');
  });
});
