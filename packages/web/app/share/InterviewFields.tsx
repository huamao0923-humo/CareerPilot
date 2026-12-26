import { flushSync } from 'react-dom';
import { Plus, X } from 'lucide-react';
import type { InterviewResult } from '@careerpilot/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { INTERVIEW_RESULT_LABEL } from '@/lib/labels';
import {
  ADVICE_MAX,
  countChars,
  MAX_QUESTIONS,
  PROCESS_MAX,
  PROCESS_MIN,
  type Draft,
  type Errors,
} from './draft';
import { Choices, Field, FieldGroup } from './Field';

interface InterviewFieldsProps {
  value: Draft['interview'];
  onChange: (patch: Partial<Draft['interview']>) => void;
  errors: Errors;
  years: number[];
}

const RESULTS = Object.entries(INTERVIEW_RESULT_LABEL) as Array<[InterviewResult, string]>;
const DIFFICULTIES: Array<[string, string]> = [
  ['1', '1 很簡單'],
  ['2', '2 簡單'],
  ['3', '3 普通'],
  ['4', '4 困難'],
  ['5', '5 很難'],
];
const MONTHS = Array.from({ length: 12 }, (_, index) => String(index + 1));

export function InterviewFields({ value, onChange, errors, years }: InterviewFieldsProps) {
  const { questions } = value;

  const addQuestion = () => {
    flushSync(() => onChange({ questions: [...questions, ''] }));
    document.getElementById(`question-${questions.length}`)?.focus();
  };
  const removeQuestion = (index: number) => {
    flushSync(() => onChange({ questions: questions.filter((_, i) => i !== index) }));
    document.getElementById(`question-${Math.max(0, index - 1)}`)?.focus();
  };

  return (
    <>
      <FieldGroup id="interviewMonth" label="面試時間" error={errors.interviewMonth}>
        <div className="grid grid-cols-2 gap-3">
          <Select
            aria-label="面試年份"
            required
            value={value.year}
            onChange={(event) => onChange({ year: event.target.value })}
          >
            <option value="" disabled>
              年
            </option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year} 年
              </option>
            ))}
          </Select>
          <Select
            aria-label="面試月份"
            required
            value={value.month}
            onChange={(event) => onChange({ month: event.target.value })}
          >
            <option value="" disabled>
              月
            </option>
            {MONTHS.map((month) => (
              <option key={month} value={month}>
                {month} 月
              </option>
            ))}
          </Select>
        </div>
      </FieldGroup>

      <Choices
        id="result"
        label="結果"
        options={RESULTS}
        value={value.result}
        onChange={(result) => onChange({ result })}
        error={errors.result}
        className="grid-cols-2 sm:grid-cols-4"
      />
      <Choices
        id="difficulty"
        label="難度"
        options={DIFFICULTIES}
        value={value.difficulty}
        onChange={(difficulty) => onChange({ difficulty })}
        error={errors.difficulty}
        className="grid-cols-3 sm:grid-cols-5"
      />

      <Field id="rounds" label="總共幾關" optional error={errors.rounds}>
        {(props) => (
          <Input
            {...props}
            inputMode="numeric"
            autoComplete="off"
            value={value.rounds}
            onChange={(event) => onChange({ rounds: event.target.value })}
            placeholder="例如 2"
            className="max-w-40"
          />
        )}
      </Field>

      <Field
        id="process"
        label="面試流程"
        hint={`${PROCESS_MIN} 到 ${PROCESS_MAX} 字，目前 ${countChars(value.process)} 字。請不要寫出面試官姓名、電話等個人資料。`}
        error={errors.process}
      >
        {(props) => (
          <Textarea
            {...props}
            value={value.process}
            onChange={(event) => onChange({ process: event.target.value })}
            placeholder="例如：怎麼收到通知、每一關跟誰談、花多久、氣氛如何、多久收到結果"
            className="min-h-44"
          />
        )}
      </Field>

      <FieldGroup
        id="questions"
        label="被問到的考題"
        optional
        hint={`最多 ${MAX_QUESTIONS} 題。簽過保密約定的題目請不要寫。`}
      >
        <ul className="space-y-2">
          {questions.map((question, index) => {
            const id = `question-${index}`;
            const error = errors[id];
            return (
              <li key={index}>
                <div className="flex gap-2">
                  <Input
                    id={id}
                    aria-label={`第 ${index + 1} 題`}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error && `${id}-error`}
                    value={question}
                    onChange={(event) =>
                      onChange({ questions: questions.map((q, i) => (i === index ? event.target.value : q)) })
                    }
                    placeholder="例如：為什麼想離開上一份工作？"
                  />
                  {questions.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-11 shrink-0"
                      aria-label={`移除第 ${index + 1} 題`}
                      onClick={() => removeQuestion(index)}
                    >
                      <X />
                    </Button>
                  )}
                </div>
                {error && (
                  <p id={`${id}-error`} className="mt-1 text-sm font-medium text-destructive">
                    {error}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        {questions.length < MAX_QUESTIONS && (
          <Button type="button" variant="outline" size="sm" onClick={addQuestion}>
            <Plus /> 再加一題
          </Button>
        )}
      </FieldGroup>

      <Field
        id="advice"
        label="給後來的人的建議"
        optional
        hint={`最多 ${ADVICE_MAX} 字，目前 ${countChars(value.advice)} 字`}
        error={errors.advice}
      >
        {(props) => (
          <Textarea
            {...props}
            value={value.advice}
            onChange={(event) => onChange({ advice: event.target.value })}
          />
        )}
      </Field>
    </>
  );
}
