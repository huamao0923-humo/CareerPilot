import { ValidateBy } from 'class-validator';
import * as bcrypt from 'bcrypt';

const BCRYPT_ROUNDS = 12;
/** bcrypt 只看前 72 bytes，超過的部分會被默默忽略 */
const MAX_PASSWORD_BYTES = 72;

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

// 帳號不存在時也做一次比對，讓回應時間相近
const dummyHash = hashPassword('no-such-account');

export async function verifyPassword(
  password: string,
  hash: string | undefined,
): Promise<boolean> {
  const matches = await bcrypt.compare(password, hash ?? (await dummyHash));
  return (
    matches &&
    hash !== undefined &&
    Buffer.byteLength(password) <= MAX_PASSWORD_BYTES
  );
}

export function IsNewPassword(): PropertyDecorator {
  return ValidateBy({
    name: 'isNewPassword',
    validator: {
      validate: (value: unknown) => {
        if (typeof value !== 'string') return false;
        const bytes = Buffer.byteLength(value);
        return bytes >= 8 && bytes <= MAX_PASSWORD_BYTES;
      },
      defaultMessage: () =>
        '密碼長度需為 8 到 72 個英數字元（中文每字算 3 個）',
    },
  });
}
