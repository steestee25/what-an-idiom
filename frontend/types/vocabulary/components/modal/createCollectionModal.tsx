export interface CreateCollectionModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  collectionName: string;
  setCollectionName: (name: string) => void;
  isPublic: boolean;
  setIsPublic: (value: boolean) => void;
  isCreating: boolean;
}
