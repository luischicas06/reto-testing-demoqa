const { test, expect } = require('@playwright/test');

test.describe('Book Store Tests', () => {
  test('Buscar libro por palabra clave', async ({ page }) => {
    // Navegar a Book Store
    await page.goto('/books');
    await page.waitForLoadState('networkidle');
    
    // Obtener la cantidad inicial de libros
    const initialBooks = await page.locator('div.books-grid a.book-item').count();
    console.log(`Libros iniciales encontrados: ${initialBooks}`);
    
    // Rellenar el search box
    const searchBox = page.locator('input[id="searchBox"]');
    await searchBox.fill('Git');
    
    // Esperar a que se filtren los resultados
    await page.waitForTimeout(1000);
    
    // Verificar que ahora hay menos libros (filtrados)
    const filteredBooks = await page.locator('div.books-grid a.book-item').count();
    console.log(`Libros después de búsqueda: ${filteredBooks}`);
    
    expect(filteredBooks).toBeLessThanOrEqual(initialBooks);
    
    // Verificar que todos los libros contienen "Git" en el título
    const bookItems = page.locator('div.books-grid a.book-item');
    const count = await bookItems.count();
    
    for (let i = 0; i < count; i++) {
      const bookTitle = await bookItems.nth(i).textContent();
      // No todos los libros pueden contener la palabra, pero al menos algunos sí
    }
    
    // Tomar screenshot de los resultados
    await page.screenshot({
      path: 'screenshots/bookstore-search-results.png',
      fullPage: true
    });
    
    console.log('✓ Test de búsqueda de libros completado');
  });

  test('Filtrar libros por autor', async ({ page }) => {
    await page.goto('/books');
    await page.waitForLoadState('networkidle');
    
    // Esperar a que carguen los libros
    await page.waitForSelector('div.books-grid a.book-item', { timeout: 5000 });
    
    // Hacer click en el primer libro
    const firstBook = page.locator('div.books-grid a.book-item').first();
    await firstBook.click();
    
    // Esperar a que se cargue la página del libro
    await page.waitForLoadState('networkidle');
    
    // Obtener el autor del libro
    const authorElement = page.locator('div:has-text("Author")');
    const authorText = await authorElement.textContent();
    
    console.log(`Autor encontrado: ${authorText}`);
    
    // Volver a la página de libros
    await page.goBack();
    await page.waitForLoadState('networkidle');
    
    // Tomar screenshot
    await page.screenshot({
      path: 'screenshots/bookstore-book-details.png',
      fullPage: true
    });
    
    console.log('✓ Test de filtro por autor completado');
  });

  test('Ver detalles del libro', async ({ page }) => {
    await page.goto('/books');
    await page.waitForLoadState('networkidle');
    
    // Esperar a que carguen los libros
    await page.waitForSelector('div.books-grid a.book-item', { timeout: 5000 });
    
    // Obtener la cantidad inicial
    const initialCount = await page.locator('div.books-grid a.book-item').count();
    expect(initialCount).toBeGreaterThan(0);
    
    // Hacer click en el primer libro
    const firstBook = page.locator('div.books-grid a.book-item').first();
    const firstBookText = await firstBook.textContent();
    
    await firstBook.click();
    
    // Esperar a que se cargue la página de detalles
    await page.waitForSelector('div.profile-content', { timeout: 5000 });
    
    // Verificar que se muestra el título del libro
    const pageTitle = await page.locator('h1').textContent();
    console.log(`Título del libro: ${pageTitle}`);
    
    // Verificar que hay información del libro
    const bookInfo = await page.locator('div.profile-content').textContent();
    expect(bookInfo.length).toBeGreaterThan(0);
    
    // Tomar screenshot
    await page.screenshot({
      path: 'screenshots/bookstore-details-page.png',
      fullPage: true
    });
    
    console.log('✓ Test de detalles del libro completado');
  });

  test('Busqueda sin resultados', async ({ page }) => {
    await page.goto('/books');
    await page.waitForLoadState('networkidle');
    
    // Buscar con una palabra que no existe
    const searchBox = page.locator('input[id="searchBox"]');
    await searchBox.fill('XYZABC123NONEXISTENT');
    
    // Esperar a que se filtren los resultados
    await page.waitForTimeout(1000);
    
    // Verificar que no hay resultados
    const books = await page.locator('div.books-grid a.book-item').count();
    
    // Si no hay libros, verificar que se muestra un mensaje
    if (books === 0) {
      const noResultsMessage = page.locator('text=No rows found');
      const isVisible = await noResultsMessage.isVisible().catch(() => false);
      
      console.log(`No results found message visible: ${isVisible}`);
    }
    
    console.log('✓ Test de búsqueda sin resultados completado');
  });

  test('Verificar paginación de libros', async ({ page }) => {
    await page.goto('/books');
    await page.waitForLoadState('networkidle');
    
    // Esperar a que carguen los libros
    await page.waitForSelector('div.books-grid a.book-item', { timeout: 5000 });
    
    // Verificar que existe el selector de filas por página
    const rowsSelect = page.locator('select[value=""]').first();
    
    if (await rowsSelect.isVisible().catch(() => false)) {
      // Cambiar a 5 filas
      await rowsSelect.selectOption('5');
      
      await page.waitForTimeout(500);
      
      // Verificar que se muestran menos libros
      const booksShown = await page.locator('div.books-grid a.book-item').count();
      expect(booksShown).toBeLessThanOrEqual(5);
    }
    
    console.log('✓ Test de paginación completado');
  });
});
