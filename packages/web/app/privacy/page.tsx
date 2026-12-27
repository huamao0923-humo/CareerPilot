import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyPage, PolicySection, ToFill } from '@/components/blocks/PolicyPage';

export const metadata: Metadata = {
  title: '隱私權政策',
  description: '本站保存哪些資料、哪些會公開、如何刪除。',
};

export default function PrivacyPage() {
  return (
    <PolicyPage
      title="隱私權政策"
      intro="這份文件說明我們保存哪些資料、用來做什麼、哪些會公開，以及你可以怎麼刪除。"
    >
      <PolicySection title="誰在處理你的資料">
        <p>
          本站由 <ToFill>營運者名稱</ToFill> 營運。個人資料相關問題請聯絡 <ToFill>聯絡 Email</ToFill>。
        </p>
      </PolicySection>

      <PolicySection title="我們保存什麼">
        <ul>
          <li>
            <strong>帳號：</strong>
            Email、暱稱、密碼（只存 bcrypt 雜湊，我們看不到原文）、建立時間、Email 驗證時間、解鎖期限。
          </li>
          <li>
            <strong>用 Google 或 LINE 登入：</strong>
            對方給我們的帳號識別碼。Google 另外提供你的 Email；LINE 不提供，所以第一次登入要請你自己填。我們不要求也不保存你的姓名、照片與好友名單，也不會在你的
            Google 或 LINE 上發文或傳訊息。
          </li>
          <li>
            <strong>投稿：</strong>
            公司、職務、職稱、城市、面試內容、薪資數字，以及送出、審核與公開的時間。投稿在資料庫中會連到你的帳號，審核員介面不顯示你的
            Email。
          </li>
          <li>
            <strong>應徵紀錄：</strong>
            公司、職務、哪一關、結果、月份、開始等的日期、等待時間的級距、公司何時說薪資，以及你是否同意計入統計。這些資料看得出你正在應徵哪家公司，屬於敏感資料。沒有同意計入統計的紀錄，審核員介面不會顯示；同意的，審核員會看到內容、帳號建立月份與回報筆數，看不到你的暱稱、Email
            與開始等的日期。
          </li>
          <li>
            <strong>職務問答：</strong>
            你寫的提問與回答、你自己填的「做過這個職務」與年資、審核狀態與時間。問答在資料庫中會連到你的帳號，審核員介面不顯示你的暱稱與
            Email。
          </li>
          <li>
            <strong>檢舉：</strong>檢舉原因、說明，以及你選擇留下的聯絡 Email。
          </li>
          <li>
            <strong>審核紀錄：</strong>審核員對投稿、問答與應徵紀錄做過的動作、說明與時間。
          </li>
          <li>
            <strong>重設密碼與驗證 Email：</strong>
            連結的雜湊值與到期時間。重設密碼的連結 1 小時後失效，驗證 Email 的連結 24 小時後失效。
          </li>
        </ul>
        <p>
          我們會用你的連線 IP 限制短時間內的大量請求，但不寫入資料庫。主機與網路服務商可能另外保留連線紀錄，保存期間為{' '}
          <ToFill>確認主機商後補上</ToFill>。
        </p>
      </PolicySection>

      <PolicySection title="用途">
        <p>
          用來讓你登入、保存你的應徵紀錄、審核與公開投稿和問答、計算統計、處理檢舉，以及寄送驗證 Email、重設密碼和請你確認投稿內容的信。我們不把這些資料賣給或交給廣告商，也不會把你的身分提供給你評論的公司；依法必須提供時除外。
        </p>
        <p>不提供 Email 仍可瀏覽公開內容與統計，但無法投稿、提問、回答或使用應徵紀錄。沒有驗證 Email 也能使用這些功能，只是應徵紀錄不會計入統計，面試心得的作者人數也不算你。</p>
      </PolicySection>

      <PolicySection title="哪些內容會公開">
        <ul>
          <li>公開頁面不顯示你的帳號、暱稱或 Email，公開時間只到月份。</li>
          <li>
            面試心得會顯示公司、職務、面試時間、難度、結果與你寫的內容。同一家公司公開的面試心得未滿 3 位作者（只算 Email 已驗證的人）時，不顯示職稱與城市，面試與公開時間只到上半年或下半年；滿 3 位後才顯示職稱、城市與月份。請不要在內文寫出能認出你或他人的細節。
          </li>
          <li>個別薪資只顯示區間，不顯示你填的原始數字。</li>
          <li>
            同一家公司或職務至少有 3 位不同的人投稿，才會顯示薪資中位數；第 25 與第 75 百分位數需要 5 位。人數不夠時不顯示目前幾位；有合適的政府資料時，改放推估值。
          </li>
          <li>
            應徵紀錄的單筆內容不會公開。你同意計入統計、Email
            已驗證，且審核員看過後，才併入公司、職務與同產業的統計。公司滿 3 人才顯示等待時間，滿 5
            人才顯示比例；公司加職務、同產業都要滿 5 人。人數只顯示級距，未達門檻時不顯示目前幾人。有人持續比對同一家公司的統計變化時，仍可能推測出新增一筆的等待級距與結果，但看不出是誰。
          </li>
          <li>
            職務問答通過審核後，會公開內容、公開月份，以及你選擇填寫的「做過這個職務」與年資。
          </li>
          <li>一次投稿同時包含面試與薪資時，兩者會分開公開，公開頁面不會提示它們來自同一人。</li>
        </ul>
        <p>匿名不代表絕對無法辨識。若你的職位或經歷很特殊，請先評估再投稿。</p>
      </PolicySection>

      <PolicySection title="Cookie">
        <p>
          我們只使用必要的 cookie：cp_session 用來維持登入，效期 24 小時；用 Google 或 LINE 登入時，另外用
          cp_oauth（10 分鐘）與 cp_signup（15 分鐘）確認是同一個瀏覽器，完成後清除。目前沒有使用廣告或分析追蹤工具。
        </p>
        <p>
          <Link href="/salary/offer">Offer 比較工具</Link>在你的瀏覽器裡計算，輸入的數字不會傳到我們的伺服器。
        </p>
      </PolicySection>

      <PolicySection title="委外服務">
        <p>
          寄信使用 Resend，它會收到你的 Email 與信件內容。選擇用 Google 或 LINE 登入時，會連到對方的網站，對方會知道你使用本站，並依它自己的隱私權政策處理。網站與資料庫的主機服務商及所在地區：
          <ToFill>確認部署環境後補上</ToFill>。
        </p>
      </PolicySection>

      <PolicySection title="保存與刪除">
        <ul>
          <li>
            你可以在<Link href="/profile">我的投稿與帳號</Link>
            查看投稿與問答、修改暱稱、刪除單篇投稿或問答，或刪除整個帳號。刪除提問時，底下的回答會一起刪除。
          </li>
          <li>你可以在同一頁解除 Google 或 LINE 的連結，解除後立即刪除帳號識別碼。</li>
          <li>
            你可以在<Link href="/progress">我的應徵紀錄</Link>
            修改或刪除每一筆紀錄，也可以隨時取消計入統計。取消或刪除後，就不再計入。
          </li>
          <li>
            刪除帳號會立即刪除帳號資料與你的所有投稿、問答和應徵紀錄，包括已公開的內容與針對這些內容的檢舉，無法復原。
          </li>
          <li>
            審核紀錄會保留動作、說明與時間，但不再連到被刪除的內容。你新增的公司如果已通過審核，公司名稱也會保留，但不再連到你的帳號。
          </li>
          <li>
            刪除後，內容會立即從公開頁面消失；統計數字有短暫快取，會稍晚更新。資料庫備份的保存期間：
            <ToFill>確認備份設定後補上</ToFill>。
          </li>
        </ul>
        <p>
          依個人資料保護法，你可以要求查詢、閱覽、取得複本、補充、更正、停止蒐集處理利用或刪除你的個人資料。網站上做不到的，請寫信到{' '}
          <ToFill>聯絡 Email</ToFill>。
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
