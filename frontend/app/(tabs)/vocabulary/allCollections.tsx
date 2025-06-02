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
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { SearchableListScreen } from './lists/searchableListScreen';
import { AllCollectionsRouteParams } from '@/types/vocabulary/collections';
import CollectionCard from './components/cards/collectionCard';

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
    <CollectionCard key={collection.id ?? index} collection={collection} index={index} />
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
