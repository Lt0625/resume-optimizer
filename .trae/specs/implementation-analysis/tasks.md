# 简历优化网页 - 功能补全实现计划

## [x] Task 1: 手动排版参数调节控件
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 在StylePanel组件中添加手动排版参数调节控件
  - 实现字号下拉选择（9pt - 12pt）
  - 实现行距滑杆调节（1.25 - 1.6）
  - 实现模块间距输入（0.5em - 1.2em）
  - 实现页面内边距输入（10mm - 18mm）
- **Acceptance Criteria Addressed**: AC-手动排版
- **Test Requirements**:
  - `programmatic` TR-1.1: 切换到手动模式后，调节控件可见并可操作
  - `programmatic` TR-1.2: 修改参数后，预览区实时更新
  - `human-judgement` TR-1.3: 控件布局合理，操作流畅
- **Notes**: 需要修改StylePanel.tsx，添加新的表单控件并连接到ResumeContext

## [x] Task 2: 超量档精简提示
- **Priority**: P1
- **Depends On**: None
- **Description**: 
  - 在ResumePreview组件中添加内容超量提示
  - 当内容长度超过2500字时，在预览区顶部显示警告提示
  - 提示内容包括当前字数统计和精简建议
- **Acceptance Criteria Addressed**: AC-自动排版
- **Test Requirements**:
  - `programmatic` TR-2.1: 内容超2500字时显示警告提示
  - `programmatic` TR-2.2: 内容减少到2500字以下时警告消失
  - `human-judgement` TR-2.3: 提示位置合理，不影响简历预览
- **Notes**: 需要修改autoLayout.ts计算内容长度，在ResumePreview.tsx中显示提示

## [x] Task 3: 头像形状切换
- **Priority**: P2
- **Depends On**: None
- **Description**: 
  - 在StylePanel中添加头像形状切换按钮（圆形/方形）
  - 修改Templates.tsx的Avatar组件，支持根据设置切换形状
  - 修改AvatarUploader.tsx的预览框，保持形状一致
- **Acceptance Criteria Addressed**: AC-头像设计
- **Test Requirements**:
  - `programmatic` TR-3.1: 切换形状后，预览区头像立即更新
  - `programmatic` TR-3.2: 上传头像后，形状设置保持一致
  - `human-judgement` TR-3.3: 切换按钮位置合理，操作直观
- **Notes**: 需要在Resume类型中添加avatarShape字段，修改多个组件

## [x] Task 4: 移动端响应式优化
- **Priority**: P1
- **Depends On**: None
- **Description**: 
  - 优化EditorPage在移动端的布局
  - 实现表单与预览的Tab切换
  - 优化预览区在移动端的显示尺寸
- **Acceptance Criteria Addressed**: AC-响应式设计
- **Test Requirements**:
  - `human-judgement` TR-4.1: 手机端(<768px)显示单栏布局
  - `human-judgement` TR-4.2: Tab切换流畅，预览区可全屏查看
  - `human-judgement` TR-4.3: 所有表单控件在移动端可正常操作
- **Notes**: 需要修改EditorPage.tsx和相关CSS样式

## [x] Task 5: 添加单元测试
- **Priority**: P2
- **Depends On**: None
- **Description**: 
  - 为contentScore.ts添加单元测试（评分规则验证）
  - 为autoLayout.ts添加单元测试（排版分档验证）
  - 为storage.ts添加单元测试（存储读写验证）
- **Acceptance Criteria Addressed**: AC-代码质量
- **Test Requirements**:
  - `programmatic` TR-5.1: contentScore测试用例全部通过
  - `programmatic` TR-5.2: autoLayout测试用例全部通过
  - `programmatic` TR-5.3: storage测试用例全部通过
- **Notes**: 需要配置测试框架（如vitest），编写测试文件
