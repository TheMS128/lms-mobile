import type { Course } from 'lms-client';
import { Select } from '@/ui/choice';

const DEFAULT = '';

type Props = {
  sections: Course['sections'];
  /** Без раздела его выберет сервер. */
  selected: number | null;
  /** Раздел по умолчанию есть только у нового материала. */
  isNew: boolean;
  disabled: boolean;
  onSelect: (id: number | null) => void;
};

/** Раздел курса, в котором показан материал. */
export function SectionSelect({ sections, selected, isNew, disabled, onSelect }: Props) {
  const options = sections.map(({ id, title }) => ({ id: String(id), text: title }));
  return (
    <Select
      label="Раздел"
      options={isNew ? [{ id: DEFAULT, text: 'По умолчанию' }, ...options] : options}
      selected={selected === null ? DEFAULT : String(selected)}
      disabled={disabled}
      onSelect={(id) => onSelect(id === DEFAULT ? null : Number(id))}
    />
  );
}
