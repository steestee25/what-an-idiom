/**
 * @module CreateCollectionModal
 * @description
 * A reusable modal component that allows users to create a new idiom collection.
 * The modal supports input for the collection name and toggles between public and private visibility.
 * 
 * It is typically used within screens where users create their idioms collections.
 * 
 * Features:
 * - Input field to set the collection name.
 * - Visibility toggle between Public and Private.
 * - Confirm button that triggers the creation callback.
 * - Close button to dismiss the modal.
 * - Displays loading indicator while the creation is in progress.
 * 
 * @param {boolean} visible - Controls whether the modal is visible.
 * @param {() => void} onClose - Callback triggered when the modal is dismissed.
 * @param {() => void} onConfirm - Callback triggered when the user confirms creation.
 * @param {string} collectionName - Current value of the collection name input.
 * @param {(name: string) => void} setCollectionName - Function to update the collection name state.
 * @param {boolean} isPublic - Boolean flag indicating whether the collection is public.
 * @param {(value: boolean) => void} setIsPublic - Function to update the visibility status.
 * @param {boolean} isCreating - Whether the creation operation is currently in progress.
 * 
 * @returns {JSX.Element} A React element rendering the collection creation modal.
 */
import React from 'react';
import { View, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { Text, TextInput, Button } from 'react-native-paper';
import { COLORS } from '@/constants/theme';
import { styles } from '../../../../../styles/vocabulary/components/modal/createCollectionModal.styles';

interface CreateCollectionModalProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  collectionName: string;
  setCollectionName: (name: string) => void;
  isPublic: boolean;
  setIsPublic: (value: boolean) => void;
  isCreating: boolean;
}

const CreateCollectionModal: React.FC<CreateCollectionModalProps> = ({
  visible,
  onClose,
  onConfirm,
  collectionName,
  setCollectionName,
  isPublic,
  setIsPublic,
  isCreating,
}) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContainerInner}>
          <Text variant='headlineSmall' style={{ marginBottom: 16 }}>Create Collection</Text>

          <Text variant="titleMedium" style={{ marginBottom: 6 }}>Collection Name</Text>
          <TextInput
            placeholder="Enter collection name"
            value={collectionName}
            onChangeText={setCollectionName}
            mode="outlined"
          />

          <Text variant="titleMedium" style={{ marginBottom: 6, marginTop: 25 }}>Visibility</Text>
          <View style={{ flexDirection: 'row', marginBottom: 16 }}>
            <TouchableOpacity
              onPress={() => setIsPublic(true)}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderRadius: 20,
                backgroundColor: isPublic ? COLORS.primary : COLORS.evenLighter,
                borderWidth: isPublic === false ? 1 : 0,
                borderColor: isPublic === false ? COLORS.myGrey : COLORS.primary,
                marginRight: 8,
              }}
            >
              <Text style={{ color: isPublic ? COLORS.background : COLORS.myGrey }}>Public</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setIsPublic(false)}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                borderRadius: 20,
                backgroundColor: isPublic === false ? COLORS.primary : COLORS.evenLighter,
                borderWidth: isPublic === true ? 1 : 0,
                borderColor: isPublic === false ? COLORS.primary : COLORS.myGrey,
              }}
            >
              <Text style={{ color: isPublic === false ? COLORS.background : COLORS.myGrey }}>Private</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalActionButtons}>
            <Button mode="outlined" onPress={onClose}>
              Close
            </Button>
            <Button
              mode="contained"
              disabled={isCreating}
              onPress={onConfirm}
            >
              {isCreating ? (
                <ActivityIndicator size="small" color={COLORS.lighter} />
              ) : (
                "Confirm"
              )}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CreateCollectionModal;
