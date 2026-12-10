export interface AvatarProps {
  name: string;
  uri?: string | null;
  size?: number;
  online?: boolean;
  showBadge?: boolean;
  isMember?: boolean;
}
