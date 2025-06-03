/**
 * @module CollectionCard
 * @description 
 * This component renders an individual collection card for display on the vocabulary screen
 * that previews collection data. It visually represents a collection with its name, visibility status, 
 * and verification/personal tags.
 * 
 * The card uses iconography and styling to distinguish between:
 * - Public vs private collections
 * - Personal vs verified collections
 * 
 * It is designed to be reusable in list views or other previews where a compact representation
 * of a vocabulary collection is needed.
 * 
 * @param {object} props - The component props.
 * @param {object} props.collection - The collection object containing metadata (e.g., name, visibility).
 * @param {number} props.index - The index of the card in the collection list (used as key).
 * @returns {JSX.Element} A styled card representing a vocabulary collection.
 */
import React from 'react';
import { View } from 'react-native';
import { Card, Chip, Text } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { styles } from '@/styles/vocabulary/components/cards/collectionCard.styles';
import { COLORS } from '@/constants/theme';
import { CollectionCardProps } from '@/types/vocabulary/components/cards/collectionCard';


const CollectionCard: React.FC<CollectionCardProps> = ({ collection, index }) => (
  <Card key={index} style={styles.collectionCard}>
    <Card.Content>
      <View style={styles.collectionTopRow}>
        {/* Lock icon indicating public/private collection */}
        <FontAwesome6
          name={collection.isPublic ? 'lock-open' : 'lock'}
          size={22}
          color={collection.isPublic ? COLORS.primary : COLORS.myGrey}
          solid
        />

        {/* Collection name */}
        <Text variant="titleLarge" style={styles.collectionLabel}>{collection.name}</Text>

        {/* Star icon */}
        <FontAwesome6
          name="star"
          size={22}
          color={COLORS.lightBulb}
          solid
          style={styles.starIcon}
        />
      </View>

      <View style={styles.chipRow}>
        {/* Chip for personal collections */}

        {collection.isPersonal && (
          <Chip style={styles.personalChip}>Personal</Chip>
        )}

        {/* Chip for verified collections */}
        {collection.isCollectionVerified && (
          <Chip style={styles.verifiedChip}>Verified</Chip>
        )}
      </View>
    </Card.Content>
  </Card>
);

export default CollectionCard;
