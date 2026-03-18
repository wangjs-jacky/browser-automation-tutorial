import { test, expect } from '@playwright/test';

/**
 * 登录功能测试示例
 */
test.describe('登录功能测试', () => {
  /**
   * 测试前置：每个测试前访问登录页
   */
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('应该显示登录表单', async ({ page }) => {
    // 验证表单元素存在
    await expect(page.locator('input[name="email"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('应该能够成功登录', async ({ page }) => {
    // 1. 填写表单
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');

    // 2. 点击登录按钮
    await page.click('button[type="submit"]');

    // 3. 验证跳转到首页
    await expect(page).toHaveURL('/dashboard');

    // 4. 验证显示欢迎信息
    await expect(page.locator('.welcome-message')).toContainText('欢迎');
  });

  test('应该显示错误提示（空邮箱）', async ({ page }) => {
    // 不填写邮箱，直接提交
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');

    // 验证显示邮箱必填错误
    await expect(page.locator('.error-message')).toContainText('请输入邮箱');
  });

  test('应该显示错误提示（密码错误）', async ({ page }) => {
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'wrong-password');
    await page.click('button[type="submit"]');

    // 验证显示密码错误
    await expect(page.locator('.error-message')).toBeVisible();
    await expect(page.locator('.error-message')).toContainText('密码错误');
  });

  test('应该能够使用 "记住我" 功能', async ({ page, context }) => {
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.check('input[name="remember"]');
    await page.click('button[type="submit"]');

    // 验证登录成功
    await expect(page).toHaveURL('/dashboard');

    // 关闭页面后重新打开
    await page.close();
    const newPage = await context.newPage();
    await newPage.goto('/dashboard');

    // 验证仍然处于登录状态
    await expect(newPage.locator('.user-menu')).toBeVisible();
  });
});
