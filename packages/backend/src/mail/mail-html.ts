export function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** 背景圖只作裝飾，停用圖片或移除 style 區塊時仍可閱讀及操作。 */
export function verificationEmailHtml(webUrl: string, link: string): string {
  const banner = escapeHtml(`${webUrl}/brand/email-header.jpg`);
  const font = "Arial, 'PingFang TC', 'Microsoft JhengHei', sans-serif";
  return `<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>職場天眼｜驗證您的 Email</title>
  <style>
    @media only screen and (max-width: 520px) {
      .mail-wrap { padding: 16px 10px !important; }
      .mail-banner { height: 104px !important; padding-left: 22px !important; }
      .mail-brand { font-size: 23px !important; line-height: 32px !important; }
      .mail-content { padding: 26px 22px 24px !important; }
      .mail-title { font-size: 23px !important; line-height: 32px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#f3f7ff;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">請在 24 小時內前往職場天眼完成信箱驗證。</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3f7ff">
    <tr>
      <td class="mail-wrap" align="center" style="padding:32px 12px;">
        <!--[if mso]><table role="presentation" width="576" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff"
          style="max-width:576px;border:1px solid #d4e2f6;border-radius:18px;border-spacing:0;box-shadow:0 8px 24px #03286b0d;">
          <tr>
            <td class="mail-banner" align="left" valign="middle" height="144" bgcolor="#03286b" background="${banner}"
              style="padding-left:40px;border-radius:17px 17px 0 0;background-position:right center;background-size:cover;background-repeat:no-repeat;font-family:${font};">
              <div class="mail-brand" style="font-size:28px;line-height:38px;font-weight:800;letter-spacing:2px;color:#ffffff;">職場天眼</div>
              <div style="font-size:13px;line-height:21px;font-weight:700;letter-spacing:2px;color:#bce6ff;">CareerPilot</div>
            </td>
          </tr>
          <tr>
            <td class="mail-content" align="left" style="padding:32px 40px 28px;font-family:${font};color:#334766;">
              <h1 class="mail-title" style="margin:0 0 14px;font-size:26px;line-height:36px;font-weight:700;color:#062358;">請驗證您的 Email</h1>
              <p style="margin:0 0 24px;font-size:16px;line-height:28px;">有人用這個信箱註冊了<span style="white-space:nowrap;">職場天眼。</span><br>如果是您，請在 <strong style="color:#0034af;white-space:nowrap;">24 小時內</strong> 登入該帳號<span style="white-space:nowrap;">完成驗證。</span></p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" bgcolor="#0034af" style="border-radius:10px;background-image:linear-gradient(125deg,#115ff2,#0034af);">
                    <a href="${escapeHtml(link)}" style="display:block;font-family:${font};color:#ffffff;font-size:17px;font-weight:700;line-height:52px;mso-line-height-rule:exactly;text-decoration:none;border-radius:10px;">前往驗證 Email&ensp;<span aria-hidden="true">→</span></a>
                  </td>
                </tr>
              </table>
              <p style="margin:26px 0 0;padding-top:20px;border-top:1px solid #dce6f6;color:#566983;font-size:14px;line-height:23px;">若您沒有註冊，請<span style="white-space:nowrap;">直接忽略這封信。</span></p>
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>`;
}
