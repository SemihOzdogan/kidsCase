export interface TransactionFiltersValue {
  kind: string;
  startDay: string;
  endDay: string;
}

export type PickerField = 'kind' | 'start' | 'end';

export interface TransactionFiltersProps {
  value: TransactionFiltersValue;
  onChange: (next: TransactionFiltersValue) => void;
  kindOptions?: string[];
  availableDays?: string[];
}
