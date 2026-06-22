/** 将时间戳格式化为"刚刚 / N分钟前 / N小时前 / N天前 / 具体日期" */
export function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60_000);
  const hours   = Math.floor(diff / 3_600_000);
  const days     = Math.floor(diff / 86_400_000);
  if (minutes < 1)  return '刚刚';
  if (minutes < 60) return `${minutes}分钟前`;
  if (hours   < 24) return `${hours}小时前`;
  if (days     < 30) return `${days}天前`;
  return new Date(timestamp).toLocaleDateString('zh-CN');
}
