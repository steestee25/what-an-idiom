import { Idiom } from '@/types/vocabulary/idiom';
export type IdiomCardProps = {
  item: Idiom;
  index: number;
  onPress?: (item: Idiom, index: number) => void;
};