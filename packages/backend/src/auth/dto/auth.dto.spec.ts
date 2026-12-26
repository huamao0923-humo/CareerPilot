import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { LoginDto, SignupDto } from './auth.dto';

const VALID = {
  email: 'a@example.test',
  password: 'password',
  nickname: '小明',
};

function invalidFields(override: object): string[] {
  return validateSync(
    plainToInstance(SignupDto, { ...VALID, ...override }),
  ).map(({ property }) => property);
}

describe('SignupDto', () => {
  it.each([
    {},
    { password: 'a'.repeat(72) },
    { password: '密'.repeat(24) },
    { nickname: '字'.repeat(20) },
  ])('接受 %o', (override) => {
    expect(invalidFields(override)).toEqual([]);
  });

  it.each([
    [{ password: 'a'.repeat(7) }, 'password'],
    [{ password: 'a'.repeat(73) }, 'password'],
    [{ password: '密'.repeat(25) }, 'password'],
    [{ password: 12345678 }, 'password'],
    [{ nickname: ' 明 ' }, 'nickname'],
    [{ nickname: '字'.repeat(21) }, 'nickname'],
    [{ nickname: '小\n明' }, 'nickname'],
    [{ email: 'a@' }, 'email'],
    [{ email: { $ne: '' } }, 'email'],
  ])('拒絕 %o', (override, field) => {
    expect(invalidFields(override)).toEqual([field]);
  });
});

describe('LoginDto', () => {
  it('不檢查新密碼規則，並將 Email 轉小寫', () => {
    const dto = plainToInstance(LoginDto, {
      email: ' A@Example.test ',
      password: 'short',
    });
    expect(validateSync(dto)).toEqual([]);
    expect(dto.email).toBe('a@example.test');
  });
});
