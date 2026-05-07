import { useFormContext, Controller } from 'react-hook-form';
import type { CreatePostFormValues } from './types';

type RatingFieldName =
  | 'environmentRating'
  | 'hrRating'
  | 'interviewContentRating'
  | 'replyEfficiencyRating'
  | 'workloadRating'
  | 'overtimeRating'
  | 'teamAtmosphereRating'
  | 'managerStyleRating'
  | 'futureDevelopmentRating';

interface Props {
  name: RatingFieldName;
  label: string;
  minText: string;
  maxText: string;
}

export default function RatingRange({ name, label, minText, maxText }: Props) {
  const { control } = useFormContext<CreatePostFormValues>();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <label htmlFor={name} className="font-bold text-gray-800 text-xs">
              {label}
            </label>
            <span className="text-indigo-600 font-bold text-xs">{field.value} 分</span>
          </div>
          <input
            id={name}
            type="range"
            min={1}
            max={5}
            step={1}
            value={field.value}
            onChange={(e) => field.onChange(Number(e.target.value))}
            className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            aria-valuemin={1}
            aria-valuemax={5}
            aria-valuenow={field.value}
          />
          <div className="flex justify-between text-[10px] text-gray-400 mt-1">
            <span>{minText}</span>
            <span>{maxText}</span>
          </div>
        </div>
      )}
    />
  );
}
