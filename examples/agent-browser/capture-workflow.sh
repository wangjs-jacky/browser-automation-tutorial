#!/bin/bash
# 内容抓取示例
# 演示如何抓取网页内容并保存

set -e

OUTPUT_DIR="./output"
mkdir -p "$OUTPUT_DIR"

echo "🔍 开始内容抓取..."

# 1. 打开目标页面
echo "📄 打开 Hacker News..."
agent-browser open https://news.ycombinator.com

# 2. 等待页面加载
agent-browser wait --load networkidle

# 3. 获取页面快照
echo "📋 获取页面内容..."
agent-browser snapshot -i

# 4. 截图
echo "📸 保存截图..."
agent-browser screenshot "$OUTPUT_DIR/hn-homepage.png" --full

# 5. 获取页面文本内容
echo "📝 提取文本内容..."
agent-browser get text body > "$OUTPUT_DIR/page-content.txt"

# 6. 使用 JavaScript 提取结构化数据
echo "📊 提取新闻列表..."
agent-browser eval --stdin <<'EVALEOF'
JSON.stringify(
  Array.from(document.querySelectorAll('.athing')).slice(0, 10).map(item => {
    const titleEl = item.querySelector('.titleline > a');
    const scoreEl = item.nextElementSibling?.querySelector('.score');
    return {
      rank: item.querySelector('.rank')?.textContent?.trim(),
      title: titleEl?.textContent?.trim(),
      url: titleEl?.href,
      score: scoreEl?.textContent?.trim()
    };
  })
)
EVALEOF

# 7. 保存结果
agent-browser eval --stdin <<'EVALEOF' > "$OUTPUT_DIR/news-list.json"
JSON.stringify(
  Array.from(document.querySelectorAll('.athing')).slice(0, 10).map(item => {
    const titleEl = item.querySelector('.titleline > a');
    const scoreEl = item.nextElementSibling?.querySelector('.score');
    return {
      rank: item.querySelector('.rank')?.textContent?.trim(),
      title: titleEl?.textContent?.trim(),
      url: titleEl?.href,
      score: scoreEl?.textContent?.trim()
    };
  }), null, 2
)
EVALEOF

echo "✅ 内容已保存到 $OUTPUT_DIR/"
echo "   - hn-homepage.png (截图)"
echo "   - page-content.txt (文本内容)"
echo "   - news-list.json (结构化数据)"

echo "🎉 抓取完成！"
