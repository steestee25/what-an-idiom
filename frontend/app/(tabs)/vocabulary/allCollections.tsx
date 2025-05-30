/**
 * @module AllCollections
 * @description
 * This screen displays all idiom collections associated with the user.
 * It features a search bar to filter collections by name and a dynamic list view
 * powered by the shared `SearchableListScreen` component.
 *
 * Each collection shows whether it's public/private, verified, and/or personal
 * using icons and chips. The data is passed from a previous screen through
 * React Navigation params.
 *
 * @returns {JSX.Element} A searchable list of idiom collections.
 */

import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Card, Chip, Text } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { SearchableListScreen } from '../vocabulary/searchableListScreen';
import { COLORS } from '@/constants/theme';
import { styles } from '../../../styles/vocabulary/allCollections.styles';
import { AllCollectionsRouteParams } from '@/types/vocabulary/collections';

export default function AllCollections() {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<{ params: AllCollectionsRouteParams }, 'params'>>();
  const { collections = [], totalCollections = 0 } = route.params || {};

  const [filteredCollections, setFilteredCollections] = useState(collections);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  /**
   * @description
   * Initializes the filtered collection list once collections are loaded
   * and turns off the loading state.
   */
  useEffect(() => {
    if (collections.length) {
      setFilteredCollections(collections);
      setLoading(false);
    }
  }, [collections]);

  /**
  * @description
  * Filters the collection list in real-time based on the user's search query.
  */
  useEffect(() => {
    setFilteredCollections(
      searchQuery
        ? collections.filter(collection =>
          collection.name.toLowerCase().includes(searchQuery.toLowerCase())
        )
        : collections
    );
  }, [searchQuery, collections]);

  /**
   * @function renderItem
   * @description
   * Renders an individual collection card with metadata such as:
   * - Public/Private icon
   * - Name of the collection
   * - "Personal" and "Verified" chips
   *
   * @param {object} collection - The collection object to render.
   * @param {number} index - Index of the collection in the list.
   * @returns {JSX.Element} A styled collection card.
   */
  const renderItem = (collection: any, index: number) => (
    <Card key={index} style={styles.collectionCard}>
      <Card.Content>
        <View style={styles.collectionTopRow}>
          <FontAwesome6
            name={collection.isPublic ? "lock-open" : "lock"}
            size={22}
            color={collection.isPublic ? COLORS.primary : COLORS.myGrey}
            solid
          />
          <Text variant="titleLarge" style={styles.collectionLabel}>
            {collection.name}
          </Text>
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
            <Chip style={styles.personalChip}>
              <Text style={styles.personalChipText}>Personal</Text>
            </Chip>
          )}
          {collection.isCollectionVerified && (
            <Chip style={styles.verifiedChip}>
              <Text style={styles.verifiedChipText}>Verified</Text>
            </Chip>
          )}
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <SearchableListScreen
      title="Your Collections"
      data={filteredCollections}
      total={totalCollections}
      searchQuery={searchQuery}
      onSearch={setSearchQuery}
      isLoading={loading}
      renderItem={renderItem}
      emptyMessage="No collections match your search!"
      illustrationSource={require('../../../assets/images/vocabulary/noResults.png')}
      navigation={navigation}
    />
  );
}
