import type { Metadata } from 'next';
import Link from 'next/link';
import { PolicyPage, PolicySection, ToFill } from '@/components/blocks/PolicyPage';
import { RECORDS_HREF } from '@/lib/profile';

export const metadata: Metadata = {
  title: '投稿與檢舉規範',
  description: '什麼內容可以投稿、審核怎麼進行、如何檢舉。',
};

export default function GuidelinesPage() {
  return (
    <PolicyPage
      title="投稿與檢舉規範"
      intro="這裡說明什麼內容會通過審核、公開之後怎麼處理爭議，以及如何檢舉。"
    >
      <PolicySection title="可以寫的">
        <ul>
          <li>你親身經歷的面試流程、考題、難度與結果。</li>
          <li>你自己目前或收到 Offer 時的薪資。</li>
          <li>負面經驗也可以，請描述發生了什麼事，不要只下結論。</li>
        </ul>
      </PolicySection>

      <PolicySection title="不會通過的">
        <ul>
          <li>聽說的、代替別人寫的，或不是事實的內容。</li>
          <li>面試官、主管或同事的姓名、電話、社群帳號等能認出個人的資訊。</li>
          <li>簽過保密約定的考題原文、公司機密或未公開的文件。</li>
          <li>辱罵、歧視、威脅。</li>
          <li>廣告、灌水或重複投稿。</li>
        </ul>
      </PolicySection>

      <PolicySection id="qa" title="職稱問答">
        <p>職稱的面試準備頁可以提問，也可以回答練習題或其他網友的提問。內容只談工作本身，不談特定公司。</p>
        <ul>
          <li>不要寫公司名稱，包括簡稱、代號或一看就知道是哪家的描述。想分享某家公司的面試，請改投面試心得，那邊的匿名保護比較完整。</li>
          <li>不要寫人名或能認出個人的資訊。</li>
          <li>不要寫真實考題的原文。</li>
          <li>不能放網址。提問 5 到 100 字，回答 10 到 300 字。</li>
          <li>「擔任過這個職稱」和年資是回答者自己填的，我們沒有查證。</li>
          <li>提問與回答都先審後上。待審的提問太多時，會暫停收新的提問。</li>
          <li>刪除提問時，底下的回答會一起刪除。</li>
        </ul>
      </PolicySection>

      <PolicySection id="progress" title="進度回報">
        <p>
          進度回報是你自己的應徵紀錄。單筆永遠不公開；只有你勾選同意，而且 Email 已驗證，才會交給審核員查看並計入統計。
        </p>
        <ul>
          <li>只回報你自己應徵的進度，每一關請照實填寫。</li>
          <li>不要替別人填，也不要用多個帳號或假的進度影響統計。</li>
          <li>審核員定期查看同意計入的回報，排除可疑的資料。審核員看不到你的 Email 與暱稱。</li>
          <li>計入後如果你修改內容，會先移出統計，等審核員重新看過。</li>
          <li>人數達到門檻才會公開統計。未達門檻時只寫「人數還不夠」，不寫目前幾人。</li>
        </ul>
      </PolicySection>

      <PolicySection id="workplace" title="工作體驗">
        <p>點選回報公司的企業文化、職涯發展與教育訓練。單筆永遠不公開，只併入統計；三項分開呈現，不打總分。</p>
        <ul>
          <li>只回報你自己在職，或離職 3 年內的公司。一家公司一筆，情況變了可以回來修改。</li>
          <li>不知道的題目請選「不清楚」，不要用猜的。</li>
          <li>公司不可以要求員工填寫、代填，或用多個帳號影響統計。</li>
          <li>Email 驗證後，由審核員排除可疑的資料才計入。審核員看不到你的 Email 與暱稱。</li>
          <li>每一題要滿 3 人回答才公開結果，滿 5 人才公開比例。</li>
        </ul>
      </PolicySection>

      <PolicySection title="審核流程">
        <ol>
          <li>每篇投稿都由審核員人工看過，通過前不公開，也不計入統計。</li>
          <li>同時投稿面試與薪資時，面試通過後就公開，薪資會在之後的 1 到 7 天內公開，避免被看出是同一人。</li>
          <li>未通過時，你會在個人頁面看到原因。</li>
          <li>已公開的內容如果後來發現問題，審核員可以下架並說明原因；釐清後也可以恢復。</li>
          <li>每個審核動作都會留下紀錄。</li>
        </ol>
      </PolicySection>

      <PolicySection title="如何檢舉">
        <p>
          每篇公開的面試心得、薪資、提問與回答都有「檢舉」按鈕，不需要登入。請指出哪一段有問題與原因；留下 Email
          方便我們確認，但不是必填。
        </p>
        <p>
          檢舉不會讓內容自動下架，也不會讓投稿者知道是誰檢舉。審核員看過後，可能維持原狀、標註、請投稿者確認，或下架。
        </p>
      </PolicySection>

      <PolicySection id="disputed" title="「涉及爭議」標註">
        <p>
          當有人對內容的真實性提出具體質疑、而我們還無法判斷時，審核員會加上「涉及爭議」標註，提醒讀者自行判斷。標註不代表我們認定內容不實。
        </p>
      </PolicySection>

      <PolicySection title="請投稿者確認">
        <p>
          審核員可以請投稿者再次確認內容是否屬實。我們會寄信到註冊的
          Email，也會顯示在<Link href={RECORDS_HREF}>個人頁面</Link>，由投稿者按下確認。我們不會把投稿者的身分告訴檢舉人。
        </p>
      </PolicySection>

      <PolicySection title="編輯整理的內容">
        <p>
          本站除了網友投稿與政府資料，還有編輯整理的內容：公司導覽、公司部門、招募流程與職稱的面試準備。這些內容經審核員逐筆核可後才公開，不計入面試篇數、難度、錄取比例或薪資統計。
        </p>
        <ul>
          <li>公司導覽、招募流程與面試準備標示「編輯整理」，並寫明撰寫或查證日期；公司導覽與招募流程附上來源。</li>
          <li>招募流程查證超過 180 天，會標示「可能過時」。</li>
          <li>公司部門標示來源與資料日期；較早的資料會提醒可能已改組。</li>
          <li>面試準備裡的練習題都是編輯自擬，不是任何企業的考題。</li>
        </ul>
        <p>
          發現內容有誤或已經過時，請寫信到 <ToFill>聯絡 Email</ToFill>
          ，附上頁面網址，並指出哪一段有問題。我們會重新核對來源，再更正或下架。
        </p>
      </PolicySection>

      <PolicySection title="公司或當事人的聯絡方式">
        <p>
          如果你是頁面上的公司或當事人，請先使用「檢舉」功能。需要提供文件或正式函件時，請聯絡{' '}
          <ToFill>聯絡 Email</ToFill>。
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
