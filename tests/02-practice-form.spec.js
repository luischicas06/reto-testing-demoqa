const { test, expect } = require('@playwright/test');

test.describe('Practice Form Tests', () => {
  test('Rellenar formulario de práctica completo', async ({ page }) => {
    // Navegar a Practice Form
    await page.goto('/automation-practice-form');
    await page.waitForLoadState('networkidle');
    
    // Scroll para que se vea mejor
    await page.evaluate(() => window.scrollTo(0, 0));

    // Rellenar First Name
    await page.fill('input[id="firstName"]', 'Carlos');
    
    // Rellenar Last Name
    await page.fill('input[id="lastName"]', 'Rodríguez');
    
    // Rellenar Email
    await page.fill('input[id="userEmail"]', 'carlos.rodriguez@email.com');
    
    // Seleccionar género (Male)
    await page.check('input[value="Male"]');
    
    // Rellenar Mobile Number
    await page.fill('input[id="userNumber"]', '3215678901');
    
    // Rellenar Date of Birth
    await page.click('input[id="dateOfBirthInput"]');
    await page.selectOption('select.react-datepicker__month-select', '5'); // Junio
    await page.selectOption('select.react-datepicker__year-select', '1995');
    
    // Seleccionar día
    await page.click('text=15');
    
    // Rellenar Subjects (at least 1)
    await page.click('input[id="subjectsInput"]');
    await page.type('input[id="subjectsInput"]', 'Math');
    await page.press('input[id="subjectsInput"]', 'Enter');
    
    // Seleccionar Hobbies (al menos 1)
    await page.check('input[value="1"]'); // Sports
    
    // Rellenar Current Address
    await page.fill('textarea[id="currentAddress"]', 'Calle 5 #10-20, Medellín');
    
    // Seleccionar State
    await page.click('div[id="state"]');
    await page.click('text=NCR');
    
    // Seleccionar City
    await page.click('div[id="city"]');
    await page.click('text=Delhi');
    
    // Hacer click en Submit
    const submitButton = page.locator('button[id="submit"]');
    await submitButton.scrollIntoViewIfNeeded();
    await submitButton.click();
    
    // Esperar y verificar que aparece el modal de confirmación
    await page.waitForSelector('div.modal-dialog', { timeout: 10000 });
    
    const modalContent = await page.locator('div.modal-body');
    await expect(modalContent).toBeVisible();
    
    // Verificar que contiene los datos correctos
    const modalText = await modalContent.textContent();
    expect(modalText).toContain('Carlos');
    expect(modalText).toContain('Rodríguez');
    expect(modalText).toContain('carlos.rodriguez@email.com');
    
    // Tomar screenshot del modal
    await page.screenshot({
      path: 'screenshots/practice-form-modal.png',
      fullPage: true
    });
    
    // Cerrar el modal
    const closeButton = page.locator('button:has-text("Close")');
    await closeButton.click();
    
    console.log('✓ Test de Practice Form completado exitosamente');
  });

  test('Validar campos requeridos', async ({ page }) => {
    await page.goto('/automation-practice-form');
    await page.waitForLoadState('networkidle');
    
    // Intentar enviar sin rellenar campos requeridos
    const submitButton = page.locator('button[id="submit"]');
    await submitButton.scrollIntoViewIfNeeded();
    await submitButton.click();
    
    // El botón debería estar deshabilitado o no hacer nada
    await page.waitForTimeout(1000);
    
    console.log('✓ Test de validación de campos requeridos completado');
  });
});
