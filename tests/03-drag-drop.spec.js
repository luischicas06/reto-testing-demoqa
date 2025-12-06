const { test, expect } = require('@playwright/test');

test.describe('Drag and Drop Tests', () => {
  test('Validar funcionalidad de Drag and Drop', async ({ page }) => {
    // Navegar a la página Droppable
    await page.goto('/droppable');
    await page.waitForLoadState('networkidle');
    
    // Obtener referencias a los elementos
    const dragElement = page.locator('div#draggable');
    const dropZone = page.locator('div#droppable');
    
    // Verificar que el elemento arrastrabe existe
    await expect(dragElement).toBeVisible();
    
    // Verificar que el área drop existe
    await expect(dropZone).toBeVisible();
    
    // Verificar el texto inicial del área drop
    const initialText = await dropZone.textContent();
    expect(initialText).toContain('Drop here');
    
    // Obtener la ubicación de los elementos
    const dragBox = await dragElement.boundingBox();
    const dropBox = await dropZone.boundingBox();
    
    // Realizar drag and drop
    await page.dragAndDrop(
      '#draggable',
      '#droppable'
    );
    
    // Esperar un poco para que se completo la animación
    await page.waitForTimeout(1000);
    
    // Verificar que el texto cambió a "Dropped!"
    const dropZoneText = await dropZone.textContent();
    expect(dropZoneText).toContain('Dropped');
    
    // Verificar que el color de fondo cambió (clase CSS)
    const dropZoneClasses = await dropZone.getAttribute('class');
    expect(dropZoneClasses).toContain('ui-droppable-active');
    
    // Tomar screenshot del resultado
    await page.screenshot({
      path: 'screenshots/drag-drop-success.png',
      fullPage: true
    });
    
    console.log('✓ Test de Drag and Drop completado exitosamente');
  });

  test('Validar drag and drop en áreas restringidas', async ({ page }) => {
    await page.goto('/droppable');
    await page.waitForLoadState('networkidle');
    
    // Buscar tabs de "Revert Draggable" si existen
    const revertTab = page.locator('text=Revert Draggable');
    
    if (await revertTab.isVisible()) {
      await revertTab.click();
      
      const dragElement = page.locator('#draggable-revert');
      const dropZone = page.locator('#droppable');
      
      // Verificar elementos
      await expect(dragElement).toBeVisible();
      await expect(dropZone).toBeVisible();
      
      // Realizar drag
      await page.dragAndDrop('#draggable-revert', '#droppable');
      
      await page.waitForTimeout(500);
      
      console.log('✓ Test de Drag and Drop revert completado');
    }
  });

  test('Validar multiple drop zones', async ({ page }) => {
    await page.goto('/droppable');
    await page.waitForLoadState('networkidle');
    
    // Buscar tab de "Accept or Prevent" si existe
    const acceptTab = page.locator('text=Accept or Prevent');
    
    if (await acceptTab.isVisible()) {
      await acceptTab.click();
      
      const dragElement = page.locator('#draggable');
      const acceptZone = page.locator('#droppableAccept');
      const rejectZone = page.locator('#droppableReject');
      
      // Verificar que existen
      await expect(dragElement).toBeVisible();
      await expect(acceptZone).toBeVisible();
      
      // Realizar drag al área que acepta
      await page.dragAndDrop('#draggable', '#droppableAccept');
      
      await page.waitForTimeout(500);
      
      // Verificar que fue aceptado
      const acceptText = await acceptZone.textContent();
      expect(acceptText).toContain('Dropped');
      
      console.log('✓ Test de múltiples drop zones completado');
    }
  });
});
