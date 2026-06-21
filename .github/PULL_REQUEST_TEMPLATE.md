name: Pull Request
about: 提交代码合并请求
title: ""
labels: []
body:
  - type: markdown
    attributes:
      value: |
        感谢你的贡献！请填写以下信息。
  - type: textarea
    id: description
    attributes:
      label: 变更描述
      description: 简要描述本次变更的内容和目的
    validations:
      required: true
  - type: textarea
    id: testing
    attributes:
      label: 测试说明
      description: 如何验证本次变更
    validations:
      required: true
  - type: checkboxes
    id: checklist
    attributes:
      label: 检查清单
      options:
        - label: 代码通过 TypeScript 编译（npx tsc --noEmit）
          required: true
        - label: 代码通过 Lint 检查（npm run lint）
          required: true
        - label: 所有测试通过（npx vitest run）
          required: true
        - label: 已更新相关文档
          required: false
