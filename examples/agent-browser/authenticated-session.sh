#!/bin/bash
# 认证会话示例
# 演示如何保存和复用登录状态

set -e

AUTH_FILE="./auth-state.json"

# 检查是否已有保存的认证状态
if [ -f "$AUTH_FILE" ]; then
    echo "🔑 发现已保存的认证状态，正在加载..."
    agent-browser state load "$AUTH_FILE"
    agent-browser open https://httpbin.org/basic-auth/user/passwd
    agent-browser snapshot
    echo "✅ 使用已保存的会话访问成功！"
else
    echo "🔐 没有找到认证状态，开始新的认证流程..."

    # 这里演示保存一个简单的会话状态
    # 实际使用时，需要先完成登录流程
    agent-browser open https://httpbin.org
    agent-browser wait --load networkidle

    # 保存当前状态
    agent-browser state save "$AUTH_FILE"
    echo "💾 认证状态已保存到 $AUTH_FILE"
fi

echo "🎉 认证会话演示完成！"
