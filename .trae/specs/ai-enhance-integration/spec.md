# 未完成功能统计分析与 AI 润色集成 Spec

## Why
项目 MVP 已完成但存在多个未集成的功能模块（AI 润色按钮未接入表单、表单验证缺失、填写引导缺失等），需要系统性盘点所有未完成项，制定分阶段实施计划，并优先完成 AI 润色功能的端到端集成。

## What Changes
- 对所有未完成功能进行全面统计分析
- 分析各功能未完成的主要难点及解决方案
- 制定分阶段任务完成计划
- 完成 AI 润色功能在 ExperienceForm 和 ProjectsForm 中的集成
- 利用 AI 润色功能对模拟简历数据进行实际润色验证

## Impact
- Affected specs: 后续功能开发建议 v3.0、产品战略分析
- Affected code: ExperienceForm.tsx、ProjectsForm.tsx、AIEnhanceModal.tsx、aiService.ts

## ADDED Requirements

### Requirement: AI 润色按钮集成到工作经历表单
The system SHALL provide AI enhance button on each bullet row in ExperienceForm.

#### Scenario: 用户点击工作经历 bullet 旁的 AI 润色按钮
- **WHEN** user clicks the AI enhance button next to a bullet point
- **THEN** the AIEnhanceModal opens with the bullet text, and after enhancement the user can apply the result

### Requirement: AI 润色按钮集成到项目经历表单
The system SHALL provide AI enhance button on the project description in ProjectsForm.

#### Scenario: 用户点击项目描述旁的 AI 润色按钮
- **WHEN** user clicks the AI enhance button next to project description
- **THEN** the AIEnhanceModal opens with the description text, and after enhancement the user can apply the result

## MODIFIED Requirements

### Requirement: 功能评估矩阵更新
更新后续功能开发建议文档中的功能评估矩阵，增加"当前状态"列，标注每个功能的实际完成状态（已实现/已开发未集成/未开发）。

### Requirement: 分阶段路线图更新
更新 Phase 1/2/3 路线图，补充每个功能的"难点分析"和"解决方案"字段。

## REMOVED Requirements
None
