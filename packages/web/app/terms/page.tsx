import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactEmail, PolicyPage, PolicySection, ToFill } from '@/components/blocks/PolicyPage';
import { OPEN_DATA_LICENSE } from '@/lib/sources';

export const metadata: Metadata = {
  title: '服務條款',
  description: '使用本站與投稿時的約定。',
};

export default function TermsPage() {
  return (
    <PolicyPage title="服務條款" intro="使用本站或建立帳號，表示你同意以下約定。">
      <PolicySection title="服務內容">
        <p>
          本站提供面試心得、薪資統計、進度回報與應徵紀錄、工作體驗統計、職稱問答、政府公開資料與公開職缺查詢、編輯整理的公司與面試準備內容，以及 Offer 換算工具。本站不是人力銀行，不媒合工作，也不代表頁面上的任何公司。
        </p>
        <p>
          職缺取自勞動部台灣就業通，本站不刊登職缺，也不代收履歷。職缺內容與應徵方式以原始頁面為準。
        </p>
      </PolicySection>

      <PolicySection title="數字的意義與限制">
        <ul>
          <li>
            標示「政府資料」的數字來自政府公開資料，依
            <a href={OPEN_DATA_LICENSE.href} target="_blank" rel="noreferrer">
              {OPEN_DATA_LICENSE.name}
            </a>
            使用。上市櫃公司的非主管薪資是全公司統計，不分職稱，不能當成某個職稱的薪資。
          </li>
          <li>網友投稿代表投稿者的個人經驗。我們會人工審核，但沒有查驗薪資單或錄取文件，無法保證內容正確。</li>
          <li>統計結果與換算工具僅供參考，請以公司提供的正式文件為準。</li>
        </ul>
      </PolicySection>

      <PolicySection title="帳號">
        <ul>
          <li>請使用自己的 Email、Google 或 LINE 帳號註冊，並保管好密碼與這些帳號。</li>
          <li>不得建立多個帳號來灌水、影響薪資或進度統計，或重複取得解鎖天數。</li>
          <li>違反本條款或投稿規範時，我們可以停用帳號。停用後不能登入與投稿。</li>
        </ul>
      </PolicySection>

      <PolicySection title="投稿">
        <ul>
          <li>你必須是依親身經驗填寫，並對內容負責。詳細規則見投稿與檢舉規範。</li>
          <li>
            投稿的著作權仍屬於你。你同意本站在提供服務所需的範圍內，免費保存、公開顯示與彙整統計該內容；你刪除投稿後，本站即停止公開。
          </li>
          <li>我們可以依規範退回、下架或標註投稿。</li>
          <li>職稱問答的提問與回答同樣適用以上約定。刪除提問時，底下的回答會一起刪除。</li>
          <li>
            進度回報只有你自己看得到。你勾選同意後，本站才會把它交給審核員，並匿名計入統計；你可以隨時取消同意或刪除。工作體驗送出就是同意匿名計入統計，單筆不公開，你可以隨時修改或刪除。
          </li>
        </ul>
        <p>
          <Link href="/guidelines">閱讀投稿與檢舉規範</Link>
        </p>
      </PolicySection>

      <PolicySection title="費用與解鎖全文">
        <p>
          薪資統計與地圖免費查看。首頁標示的免費開放期間內，面試心得全文也免費，不需要投稿或登入。之後如果改變開放方式，會先在網站上公告。
        </p>
        <p>
          開放期間以外，面試心得未解鎖時只顯示開頭與題目數。每篇投稿第一次通過審核，會讓你的帳號增加
          14 天全文閱讀期限；免費開放期間內通過的投稿，從通過當時公告的開放結束日之後開始算，之後開放日期延後也不會順延。期限可以累加，不能折現或轉讓。
        </p>
      </PolicySection>

      <PolicySection title="不可以做的事">
        <ul>
          <li>用自動程式大量擷取網友投稿，或嘗試辨識投稿者身分。</li>
          <li>干擾網站運作，或繞過登入、解鎖與限流機制。</li>
          <li>冒充他人或公司投稿。</li>
        </ul>
      </PolicySection>

      <PolicySection title="責任、準據法與聯絡方式">
        <p>
          責任限制、準據法與管轄法院：<ToFill>由律師撰寫</ToFill>。
        </p>
        <p>
          營運者：<ToFill>營運者名稱</ToFill>。聯絡方式：<ContactEmail />。
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
