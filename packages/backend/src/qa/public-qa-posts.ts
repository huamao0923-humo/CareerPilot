/**
 * 目前公開的提問與回答（q）。
 * 回答除了本身已通過，提問也要公開；回答練習題的，題目要還在該職務已核可的準備內容中。
 */
export const PUBLIC_QA_POSTS = `
  FROM qa_posts q
  JOIN job_roles j ON j.id = q."roleId"
  LEFT JOIN qa_posts parent ON parent.id = q."parentId"
  WHERE q.status = 'PUBLISHED'
    AND (
      q.kind = 'QUESTION'
      OR parent.status = 'PUBLISHED'
      OR EXISTS (
        SELECT 1 FROM editorial_items e
        WHERE e.kind = 'ROLE_PREP' AND e."itemKey" = j.slug AND e.status = 'PUBLISHED'
          AND e.payload->'questions' @> jsonb_build_array(
            jsonb_build_object('question', q."practiceQuestion")
          )
      )
    )`;
