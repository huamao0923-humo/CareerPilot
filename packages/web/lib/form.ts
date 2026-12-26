/**
 * 表單加上 noValidate 後使用：沿用欄位的 required、minLength 等規則，
 * 但回傳頁面自己的中文說明，不用各瀏覽器語言不一的提示。有錯時把焦點移到第一個欄位。
 */
export function findFormError(form: HTMLFormElement, messages: Record<string, string>): string | null {
  const field = form.querySelector<HTMLInputElement>('input:invalid, select:invalid, textarea:invalid');
  if (!field) return null;
  field.focus();
  return messages[field.name];
}
