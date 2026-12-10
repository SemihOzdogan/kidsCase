export interface ProfileRow {
  id: string;
  label: string;
  value: string;
  copyValue?: string;
  onShare?: () => void;
}

export interface ProfileModalProps {
  visible: boolean;
  initials: string;
  fullName: string;
  contractActive: boolean;
  rows: ProfileRow[];
  onClose: () => void;
}
