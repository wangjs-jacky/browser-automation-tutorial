# AI 驱动的浏览器自动化教程

> 一句话说明：本教程教你如何使用 agent-browser、Playwright 和 browser-automation skill 实现 AI 驱动的浏览器自动化。

## 目录

- [一、基础概念](#一基础概念)
- [二、准备工作](#二准备工作)
- [三、agent-browser 入门](#三agent-browser-入门)
- [四、Playwright 基础](#四playwright-基础)
- [五、browser-automation skill](#五browser-automation-skill)
- [六、实战案例](#六实战案例)
- [七、常见问题](#七常见问题)
- [八、参考资料](#八参考资料)

---

## 一、基础概念

### 什么是浏览器自动化？

浏览器自动化是指通过程序控制浏览器执行操作，例如：
- 自动填写表单
- 截取网页截图
- 抓取网页数据
- 测试 Web 应用

### 三种工具的对比

| 工具 | 类型 | 适用场景 | 特点 |
|------|------|----------|------|
| **agent-browser** | CLI 工具 | AI Agent 浏览器操作 | 轻量级、专为 AI 设计、支持快照模式 |
| **Playwright** | 测试框架 | E2E 测试、复杂自动化 | 功能强大、跨浏览器支持 |
| **browser-automation skill** | Claude Skill | Claude Code 集成 | 无缝集成到 Claude 工作流 |

---

## 二、准备工作

### 2.1 环境要求

在开始之前，请确保你的系统满足以下要求：

| 工具 | 版本要求 | 检查命令 |
|------|----------|----------|
| Node.js | >= 18.0 | `node -v` |
| npm/pnpm | 最新版 | `npm -v` 或 `pnpm -v` |
| Git | 任意版本 | `git --version` |

### 2.2 安装 agent-browser

```bash
# 方式一：npm 全局安装（推荐）
npm install -g agent-browser

# 方式二：Homebrew（macOS）
brew install agent-browser

# 方式三：Cargo（Rust）
cargo install agent-browser

# 首次使用需要下载 Chrome
agent-browser install
```

### 2.3 安装 Playwright

```bash
# 创建项目目录
mkdir playwright-demo && cd playwright-demo

# 初始化项目
npm init -y

# 安装 Playwright
npm install -D @playwright/test

# 安装浏览器
npx playwright install
```

### 2.4 配置 browser-automation skill

browser-automation skill 是 agent-browser 的 Claude Code 集成版本，已内置在 Claude Code 中。

```bash
# 验证 skill 是否可用
# 在 Claude Code 中输入: /agent-browser
```

---

## 三、agent-browser 入门

### 3.1 核心工作流程

agent-browser 使用**快照模式**进行浏览器自动化：

```
1. 打开页面 (open)
     ↓
2. 获取快照 (snapshot) → 得到元素引用 @e1, @e2...
     ↓
3. 交互操作 (click/fill/select)
     ↓
4. 重新快照 (snapshot) → 获取新的元素引用
```

### 3.2 第一个示例：打开网页并截图

```bash
# 打开网页
agent-browser open https://example.com

# 等待页面加载完成
agent-browser wait --load networkidle

# 截图
agent-browser screenshot example.png
```

### 3.3 表单自动填写示例

```bash
# 1. 打开表单页面
agent-browser open https://httpbin.org/forms/post

# 2. 获取页面快照（带交互元素引用）
agent-browser snapshot -i

# 输出示例：
# @e1 [input] "Custname"
# @e2 [input] "Tel"
# @e3 [input] "Email"
# @e4 [textarea] "Comments"
# @e5 [button] "Submit"

# 3. 填写表单
agent-browser fill @e1 "张三"
agent-browser fill @e2 "13800138000"
agent-browser fill @e3 "zhangsan@example.com"
agent-browser fill @e4 "这是一条测试评论"

# 4. 提交表单
agent-browser click @e5

# 5. 等待结果
agent-browser wait --load networkidle

# 6. 查看结果
agent-browser snapshot
```

### 3.4 命令链式调用

使用 `&&` 可以将多个命令串联执行：

```bash
# 一行完成：打开 → 等待 → 截图
agent-browser open https://example.com && agent-browser wait --load networkidle && agent-browser screenshot
```

### 3.5 常用命令速查

| 命令 | 说明 | 示例 |
|------|------|------|
| `open <url>` | 打开网页 | `agent-browser open https://google.com` |
| `snapshot -i` | 获取交互元素快照 | `agent-browser snapshot -i` |
| `click @eN` | 点击元素 | `agent-browser click @e1` |
| `fill @eN "text"` | 填写输入框 | `agent-browser fill @e1 "hello"` |
| `select @eN "option"` | 选择下拉选项 | `agent-browser select @e1 "option1"` |
| `wait --load networkidle` | 等待网络空闲 | `agent-browser wait --load networkidle` |
| `screenshot` | 截图 | `agent-browser screenshot` |
| `get text @eN` | 获取元素文本 | `agent-browser get text @e1` |
| `close` | 关闭浏览器 | `agent-browser close` |

---

## 四、Playwright 基础

### 4.1 为什么需要 Playwright？

虽然 agent-browser 适合 AI Agent 使用，但 Playwright 提供了更强大的功能：

- ✅ 跨浏览器支持（Chrome、Firefox、Safari）
- ✅ 完善的测试框架
- ✅ 丰富的调试工具
- ✅ 强大的选择器引擎

### 4.2 项目结构

```
playwright-demo/
├── package.json
├── playwright.config.ts    # Playwright 配置
├── tests/
│   ├── example.spec.ts     # 测试文件
│   └── auth.setup.ts       # 认证设置
└── test-results/           # 测试结果
```

### 4.3 配置文件

创建 `playwright.config.ts`：

```typescript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
```

### 4.4 第一个测试用例

创建 `tests/login.spec.ts`：

```typescript
import { test, expect } from '@playwright/test';

test.describe('登录功能测试', () => {
  test('应该能够成功登录', async ({ page }) => {
    // 1. 访问登录页面
    await page.goto('/login');

    // 2. 填写表单
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'password123');

    // 3. 点击登录按钮
    await page.click('button[type="submit"]');

    // 4. 验证跳转到首页
    await expect(page).toHaveURL('/dashboard');

    // 5. 验证显示欢迎信息
    await expect(page.locator('.welcome-message')).toContainText('欢迎');
  });

  test('应该显示错误提示（密码错误）', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'wrong-password');
    await page.click('button[type="submit"]');

    // 验证错误消息
    await expect(page.locator('.error-message')).toBeVisible();
    await expect(page.locator('.error-message')).toContainText('密码错误');
  });
});
```

### 4.5 数据抓取示例

创建 `tests/scrape.spec.ts`：

```typescript
import { test } from '@playwright/test';

test('抓取商品列表数据', async ({ page }) => {
  // 访问商品页面
  await page.goto('https://example.com/products');

  // 等待商品列表加载
  await page.waitForSelector('.product-list');

  // 抓取所有商品信息
  const products = await page.evaluate(() => {
    const items = document.querySelectorAll('.product-item');
    return Array.from(items).map(item => ({
      name: item.querySelector('.product-name')?.textContent?.trim(),
      price: item.querySelector('.product-price')?.textContent?.trim(),
      image: item.querySelector('img')?.src,
    }));
  });

  console.log('抓取到的商品：', products);

  // 保存到文件
  const fs = require('fs');
  fs.writeFileSync('products.json', JSON.stringify(products, null, 2));
});
```

### 4.6 运行测试

```bash
# 运行所有测试
npx playwright test

# 运行特定文件
npx playwright test tests/login.spec.ts

# 带 UI 模式运行（推荐调试使用）
npx playwright test --ui

# 生成测试报告
npx playwright show-report
```

---

## 五、browser-automation skill

### 5.1 什么是 browser-automation skill？

browser-automation skill 是 agent-browser 的 Claude Code 集成版本，允许 Claude 直接控制浏览器。

### 5.2 使用方式

在 Claude Code 中，直接描述你的需求即可：

```
用户: 帮我打开 GitHub 并搜索 "playwright"
Claude: [自动调用 agent-browser 完成操作]
```

### 5.3 典型使用场景

| 场景 | 描述示例 |
|------|----------|
| 网页截图 | "帮我打开 example.com 并截图" |
| 表单填写 | "帮我在 httpbin.org/forms/post 填写表单" |
| 数据抓取 | "抓取 Hacker News 首页的标题列表" |
| 测试验证 | "测试登录功能是否正常" |

### 5.4 Skill 配置

在 `.claude/skills/` 目录下创建或编辑 skill 配置：

```yaml
# agent-browser skill 配置示例
name: agent-browser
description: Browser automation CLI for AI agents
allowed-tools:
  - Bash(npx agent-browser:*)
  - Bash(agent-browser:*)
```

---

## 六、实战案例

### 6.1 案例：自动登录 GitHub

使用 agent-browser 实现 GitHub 自动登录：

```bash
#!/bin/bash
# github-login.sh

# 1. 打开 GitHub 登录页
agent-browser open https://github.com/login

# 2. 等待页面加载
agent-browser wait --load networkidle

# 3. 获取快照
agent-browser snapshot -i

# 4. 填写凭据（使用环境变量）
agent-browser fill @e1 "$GITHUB_USERNAME"
agent-browser fill @e2 "$GITHUB_PASSWORD"

# 5. 点击登录
agent-browser click @e3

# 6. 等待登录完成
agent-browser wait --url "**/github.com**"

# 7. 保存登录状态
agent-browser state save github-auth.json

echo "登录成功！状态已保存到 github-auth.json"
```

使用方式：

```bash
export GITHUB_USERNAME="your-username"
export GITHUB_PASSWORD="your-password"
chmod +x github-login.sh
./github-login.sh
```

### 6.2 案例：批量抓取网页数据

使用 Playwright 抓取多页数据：

```typescript
// scrape-pagination.ts
import { chromium } from 'playwright';

async function scrapeAllPages() {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();

  const allData: any[] = [];
  let pageNum = 1;

  while (true) {
    // 访问当前页
    await page.goto(`https://example.com/products?page=${pageNum}`);
    await page.waitForSelector('.product-list');

    // 抓取当前页数据
    const pageData = await page.evaluate(() => {
      const items = document.querySelectorAll('.product-item');
      return Array.from(items).map(item => ({
        name: item.querySelector('.name')?.textContent?.trim(),
        price: item.querySelector('.price')?.textContent?.trim(),
      }));
    });

    allData.push(...pageData);
    console.log(`第 ${pageNum} 页：抓取了 ${pageData.length} 条数据`);

    // 检查是否有下一页
    const nextButton = await page.$('.pagination .next:not(.disabled)');
    if (!nextButton) break;

    pageNum++;
  }

  await browser.close();

  console.log(`总共抓取了 ${allData.length} 条数据`);
  return allData;
}

scrapeAllPages();
```

### 6.3 案例：定时截图监控

使用 agent-browser 实现网站监控：

```bash
#!/bin/bash
# monitor-website.sh

WEBSITE="https://example.com"
OUTPUT_DIR="./screenshots"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p "$OUTPUT_DIR"

# 打开网页并截图
agent-browser open "$WEBSITE" && \
agent-browser wait --load networkidle && \
agent-browser screenshot "$OUTPUT_DIR/screenshot_$TIMESTAMP.png" --full

echo "截图已保存: $OUTPUT_DIR/screenshot_$TIMESTAMP.png"
```

配合 cron 定时任务：

```bash
# 每小时截图一次
0 * * * * /path/to/monitor-website.sh
```

---

## 七、常见问题

### Q1: agent-browser 和 Playwright 如何选择？

| 需求 | 推荐工具 |
|------|----------|
| AI Agent 自动化 | agent-browser |
| E2E 测试 | Playwright |
| 跨浏览器测试 | Playwright |
| 快速脚本 | agent-browser |
| 团队协作测试项目 | Playwright |

### Q2: 元素引用 @e1 失效怎么办？

当页面发生变化（导航、动态加载）后，之前的元素引用会失效。解决方法：

```bash
# 每次页面变化后重新获取快照
agent-browser click @e5    # 触发导航
agent-browser snapshot -i  # 重新获取引用
agent-browser click @e1    # 使用新引用
```

### Q3: 如何处理需要登录的网站？

三种方案：

```bash
# 方案一：使用 session 保持
agent-browser --session-name mysite open https://example.com/login
# ... 登录操作 ...
agent-browser close  # 状态自动保存

# 方案二：保存/加载状态文件
agent-browser state save auth.json
agent-browser state load auth.json

# 方案三：使用用户配置文件
agent-browser --profile ~/.browser-profile open https://example.com
```

### Q4: Playwright 测试如何调试？

```bash
# 使用 UI 模式
npx playwright test --ui

# 查看测试追踪
npx playwright test --trace on

# 生成测试报告
npx playwright show-report
```

### Q5: 如何处理动态加载的内容？

```bash
# agent-browser: 等待特定元素
agent-browser wait "#dynamic-content"

# Playwright: 使用 waitForSelector
await page.waitForSelector('#dynamic-content');
```

---

## 八、参考资料

### 官方文档

- [agent-browser GitHub](https://github.com/vercel-labs/agent-browser)
- [Playwright 官方文档](https://playwright.dev/)
- [Claude Code 文档](https://docs.anthropic.com/claude-code)

### 示例代码仓库

- [本教程示例代码](./examples/)
- [agent-browser 模板](https://github.com/vercel-labs/agent-browser/tree/master/skills/agent-browser/templates)

### 相关技能

| 技能 | 用途 |
|------|------|
| `agent-browser` | Claude Code 浏览器自动化 |
| `web-design-guidelines` | Web 界面设计审查 |

---

## License

MIT License
