import React from 'react';
import { View } from 'react-native';
import { Card, Chip, Text } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { styles } from '@/styles/vocabulary/components/cards/collectionCard.styles';
import { COLORS } from '@/constants/theme';

type CollectionCardProps = {
  collection: any;
  index: number;
};

const CollectionCard: React.FC<CollectionCardProps> = ({ collection, index }) => (
  <Card key={index} style={styles.collectionCard}>
    <Card.Content>
      <View style={styles.collectionTopRow}>
        <FontAwesome6
          name={collection.isPublic ? 'lock-open' : 'lock'}
          size={22}
          color={collection.isPublic ? COLORS.primary : COLORS.myGrey}
          solid
        />
        <Text variant="titleLarge" style={styles.collectionLabel}>{collection.name}</Text>
        <FontAwesome6
          name="star"
          size={22}
          color={COLORS.lightBulb}
          solid
          style={styles.starIcon}
        />
      </View>

      <View style={styles.chipRow}>
        {collection.isPersonal && (
          <Chip style={styles.personalChip}>Personal</Chip>
        )}
        {collection.isCollectionVerified && (
          <Chip style={styles.verifiedChip}>Verified</Chip>
        )}
      </View>
    </Card.Content>
  </Card>
);

export default CollectionCard;
