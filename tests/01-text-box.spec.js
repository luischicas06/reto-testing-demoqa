const { test, expect } = require('@playwright/test');

test.describe('Text Box Tests', () => {
  test('Rellenar y enviar formulario Text Box', async ({ page }) => {
    // Navegar a la página Text Box
    await page.goto('/text-box');
    
    // Esperar a que cargue la página
    await page.waitForLoadState('networkidle');
    
    // Obtener el usuario actual de forma aleatoria
    const fullName = 'Juan Pérez García';
    const email = 'juan.perez@ejemplo.com';
    const currentAddress = 'Calle Principal 123, Apartamento 4B, Madrid';
    const permanentAddress = 'Carrera 10 #45-67, Bogotá, Colombia';

    // Rellenar Full Name
    await page.fill('input[id="userName"]', fullName);
    
    // Rellenar Email
    await page.fill('input[id="userEmail"]', email);
    
    // Rellenar Current Address
    await page.fill('textarea[id="currentAddress"]', currentAddress);
    
    // Rellenar Permanent Address
    await page.fill('textarea[id="permanentAddress"]', permanentAddress);
    
    // Hacer click en el botón Submit
    await page.click('button[id="submit"]');
    
    // Esperar a que aparezca el panel de resultados
    await page.waitForSelector('#output', { timeout: 5000 });
    
    // Verificar que aparece el panel de resultados
    const outputPanel = await page.locator('#output');
    await expect(outputPanel).toBeVisible();
    
    // Verificar que los datos están presentes en el resultado
    const resultText = await page.locator('#output').textContent();
    
    expect(resultText).toContain(fullName);
    expect(resultText).toContain(email);
    expect(resultText).toContain(currentAddress);
    expect(resultText).toContain(permanentAddress);
    
    // Tomar screenshot del resultado
    await page.screenshot({ 
      path: 'screenshots/text-box-success.png',
      fullPage: true 
    });
    
    console.log('✓ Test de Text Box completado exitosamente');
  });

  test('Validar validación de email', async ({ page }) => {
    await page.goto('/text-box');
    await page.waitForLoadState('networkidle');
    
    // Intentar con un email inválido
    await page.fill('input[id="userName"]', 'Test User');
    await page.fill('input[id="userEmail"]', 'email-invalido');
    await page.fill('textarea[id="currentAddress"]', 'Dirección Actual');
    await page.fill('textarea[id="permanentAddress"]', 'Dirección Permanente');
    
    // Hacer click en Submit
    await page.click('button[id="submit"]');
    
    // El formulario no debería enviar con email inválido en algunos casos
    // O debería mostrar un error
    await page.waitForTimeout(1000);
    
    console.log('✓ Test de validación de email completado');
  });
});
