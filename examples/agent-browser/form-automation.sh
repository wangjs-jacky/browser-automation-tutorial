#!/bin/bash
# 表单自动填写示例
# 使用 agent-browser 自动填写 httpbin.org 的表单

set -e

echo "🚀 开始表单自动化演示..."

# 1. 打开表单页面
echo "📄 打开表单页面..."
agent-browser open https://httpbin.org/forms/post

# 2. 等待页面加载完成
agent-browser wait --load networkidle

# 3. 获取页面快照（显示交互元素）
echo "🔍 获取页面元素..."
agent-browser snapshot -i

# 4. 填写表单
echo "✏️ 填写表单..."
agent-browser fill @e1 "张三"
agent-browser fill @e2 "13800138000"
agent-browser fill @e3 "zhangsan@example.com"

# 5. 选择单选按钮（披萨尺寸）
agent-browser click @e5  # Medium

# 6. 选择多选框（配料）
agent-browser click @e7   # Bacon
agent-browser click @e9   # Cheese

# 7. 选择下拉框（配送时间）
agent-browser select @e11 "Morning"

# 8. 填写备注
agent-browser fill @e12 "请尽快配送，谢谢！"

# 9. 截图保存当前状态
echo "📸 保存截图..."
agent-browser screenshot form-filled.png

# 10. 提交表单
echo "📤 提交表单..."
agent-browser click @e13

# 11. 等待响应
agent-browser wait --load networkidle

# 12. 查看结果
echo "✅ 完成！查看结果..."
agent-browser snapshot

# 13. 截图保存结果
agent-browser screenshot form-result.png

echo "🎉 表单自动化演示完成！"
echo "截图已保存：form-filled.png, form-result.png"
