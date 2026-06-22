export interface ValidationErrors {
  [field: string]: string | undefined;
}

export function validateName(name: string): string | undefined {
  if (!name.trim()) return '姓名不能为空';
  if (name.trim().length < 2) return '姓名至少需要2个字符';
  return undefined;
}

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return undefined; // email is optional
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email.trim())) return '邮箱格式不正确';
  return undefined;
}

export function validatePhone(phone: string): string | undefined {
  if (!phone.trim()) return undefined; // phone is optional
  const re = /^1[3-9]\d{9}$/;
  if (!re.test(phone.trim().replace(/\s|-/g, ''))) return '手机号格式不正确（11位数字）';
  return undefined;
}

export function validateDateRange(
  start: string,
  end: string,
  allowEmpty = true
): string | undefined {
  if (allowEmpty && (!start || !end)) return undefined;
  if (start && end && start > end) return '开始日期不能晚于结束日期';
  if (start && !/^\d{4}(-\d{2})?(-\d{2})?$/.test(start)) return '日期格式不正确';
  if (end && !/^\d{4}(-\d{2})?(-\d{2})?$/.test(end)) return '日期格式不正确';
  return undefined;
}

export function validateBasicInfo(
  name: string,
  email: string,
  phone: string
): ValidationErrors {
  return {
    name: validateName(name),
    email: validateEmail(email),
    phone: validatePhone(phone),
  };
}
