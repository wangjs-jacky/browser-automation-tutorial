import { test, expect } from '@playwright/test';

/**
 * API 测试示例
 * Playwright 也可以用于测试 API 接口
 */
test.describe('API 测试', () => {
  test('应该能够获取用户列表', async ({ request }) => {
    const response = await request.get('https://jsonplaceholder.typicode.com/users');

    // 验证响应状态
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    // 解析响应数据
    const users = await response.json();

    // 验证数据结构
    expect(Array.isArray(users)).toBeTruthy();
    expect(users.length).toBeGreaterThan(0);

    // 验证第一个用户的数据
    const firstUser = users[0];
    expect(firstUser).toHaveProperty('id');
    expect(firstUser).toHaveProperty('name');
    expect(firstUser).toHaveProperty('email');
  });

  test('应该能够创建新用户', async ({ request }) => {
    const newUser = {
      name: '张三',
      email: 'zhangsan@example.com',
      username: 'zhangsan',
    };

    const response = await request.post('https://jsonplaceholder.typicode.com/users', {
      data: newUser,
    });

    expect(response.ok()).toBeTruthy();

    const createdUser = await response.json();
    expect(createdUser.name).toBe(newUser.name);
    expect(createdUser.email).toBe(newUser.email);
  });

  test('应该能够更新用户', async ({ request }) => {
    const updatedData = {
      name: '李四',
      email: 'lisi@example.com',
    };

    const response = await request.put('https://jsonplaceholder.typicode.com/users/1', {
      data: updatedData,
    });

    expect(response.ok()).toBeTruthy();

    const updatedUser = await response.json();
    expect(updatedUser.name).toBe(updatedData.name);
  });

  test('应该能够删除用户', async ({ request }) => {
    const response = await request.delete('https://jsonplaceholder.typicode.com/users/1');

    expect(response.ok()).toBeTruthy();
  });
});
