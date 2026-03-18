import { test, expect } from '@playwright/test';

/**
 * 数据抓取测试示例
 */
test.describe('数据抓取', () => {
  test('应该能够抓取商品列表', async ({ page }) => {
    // 访问商品页面
    await page.goto('https://demo.opencart.com/');

    // 等待商品列表加载
    await page.waitForSelector('.product-thumb');

    // 抓取所有商品信息
    const products = await page.evaluate(() => {
      const items = document.querySelectorAll('.product-thumb');
      return Array.from(items).map(item => {
        const nameEl = item.querySelector('.caption h4 a');
        const priceEl = item.querySelector('.caption .price');
        const imageEl = item.querySelector('img');

        return {
          name: nameEl?.textContent?.trim() || '',
          price: priceEl?.textContent?.trim() || '',
          image: imageEl?.src || '',
          link: nameEl?.href || '',
        };
      });
    });

    // 验证抓取到了商品
    expect(products.length).toBeGreaterThan(0);
    console.log(`抓取到 ${products.length} 个商品`);

    // 打印前 3 个商品
    products.slice(0, 3).forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} - ${product.price}`);
    });
  });

  test('应该能够抓取分页数据', async ({ page }) => {
    const allProducts: any[] = [];
    let pageNum = 1;

    // 访问第一页
    await page.goto('https://demo.opencart.com/');

    while (true) {
      // 等待商品加载
      await page.waitForSelector('.product-thumb');

      // 抓取当前页商品
      const pageProducts = await page.evaluate(() => {
        const items = document.querySelectorAll('.product-thumb');
        return Array.from(items).map(item => ({
          name: item.querySelector('.caption h4 a')?.textContent?.trim() || '',
          price: item.querySelector('.caption .price')?.textContent?.trim() || '',
        }));
      });

      allProducts.push(...pageProducts);
      console.log(`第 ${pageNum} 页：抓取了 ${pageProducts.length} 个商品`);

      // 检查是否有下一页
      const nextButton = await page.$('.pagination .pagination-next');
      if (!nextButton) break;

      // 点击下一页
      await nextButton.click();
      await page.waitForLoadState('networkidle');
      pageNum++;
    }

    console.log(`总共抓取了 ${allProducts.length} 个商品`);
    expect(allProducts.length).toBeGreaterThan(0);
  });

  test('应该能够截图保存', async ({ page }) => {
    await page.goto('https://example.com');

    // 等待页面加载
    await page.waitForLoadState('networkidle');

    // 截取整个页面
    await page.screenshot({
      path: 'test-results/full-page.png',
      fullPage: true,
    });

    // 截取特定元素
    const mainContent = await page.$('body');
    await mainContent?.screenshot({
      path: 'test-results/element.png',
    });

    console.log('截图已保存到 test-results/ 目录');
  });
});
