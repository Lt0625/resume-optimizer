import { describe, it, expect } from 'vitest';
import { scoreContent } from './contentScore';

describe('contentScore', () => {
  it('should return 0 for empty text', () => {
    expect(scoreContent('')).toEqual({ score: 0, issues: ['内容为空'] });
    expect(scoreContent('   ')).toEqual({ score: 0, issues: ['内容为空'] });
  });

  it('should score 100 for perfect content', () => {
    const result = scoreContent('主导搭建用户管理系统，提升效率50%，节省成本30万');
    expect(result.score).toBe(100);
    expect(result.issues).toHaveLength(0);
  });

  it('should subtract 25 for not starting with strong verb', () => {
    const result = scoreContent('用户管理系统开发完成，效率提升了');
    expect(result.score).toBeLessThan(100);
    expect(result.issues).toContain('建议使用强动词开头（如"主导/独立设计/优化/搭建"）');
  });

  it('should subtract 30 for no numbers', () => {
    const result = scoreContent('主导用户管理系统开发，提升了工作效率');
    expect(result.score).toBeLessThan(100);
    expect(result.issues).toContain('建议加入量化数据（百分比、时间、数量等具体数字）');
  });

  it('should subtract 15 for weak verbs without strong start', () => {
    const result = scoreContent('参与用户管理系统的开发工作');
    expect(result.score).toBeLessThan(100);
    expect(result.issues).toContain('"负责/参与/协助"描述偏弱，建议改为具体动作 + 成果');
  });

  it('should subtract 20 for short content', () => {
    const result = scoreContent('主导项目');
    expect(result.score).toBeLessThan(100);
    expect(result.issues).toContain('描述过短，建议补充更多细节');
  });

  it('should subtract 10 for long content', () => {
    const result = scoreContent('主导用户管理系统开发，提升了工作效率，优化了系统性能，增加了新功能，改进了用户体验，修复了多个bug，提高了团队协作效率，减少了开发时间，降低了维护成本'.repeat(2));
    expect(result.score).toBeLessThan(100);
    expect(result.issues).toContain('建议精简到 120 字以内，保持一条成果一行');
  });

  it('should handle multiple issues', () => {
    const result = scoreContent('参与项目');
    expect(result.score).toBeLessThan(50);
    expect(result.issues.length).toBeGreaterThan(1);
  });

  it('should not go below 0', () => {
    const result = scoreContent('参与项目');
    expect(result.score).toBeGreaterThanOrEqual(0);
    expect(result.score).toBeLessThan(50);
  });
});
