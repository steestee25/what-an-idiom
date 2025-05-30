/**
 * @module AllIdioms
 * @description
 * This screen displays all idioms the user has saved.
 * It utilizes a reusable `SearchableListScreen` component to provide:
 * - A search bar for filtering idioms.
 * - A scrollable list of idioms.
 * - A loading indicator while data is initializing.
 * - An illustration when no idioms are found or matched.
 *
 * It listens for idiom data passed through navigation params and filters them
 * in real time based on user input in the search bar.
 *
 * @param {object} route - React Navigation route object containing passed params.
 * @param {object} navigation - React Navigation navigation object for stack navigation.
 * @returns {JSX.Element} A screen displaying all user idioms with search capabilities.
 */

import React, { useEffect, useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Text, Card } from 'react-native-paper';
import { Idiom } from '@/types/vocabulary/idiom';
import { SearchableListScreen } from '../vocabulary/searchableListScreen';
import { styles } from '../../../styles/vocabulary/allIdioms.styles';
import { COLORS } from '@/constants/theme';

export default function AllIdioms({ route, navigation }: { route: any; navigation: any }) {
  const [idioms, setIdioms] = useState<Idiom[]>([]);
  const [filtered, setFiltered] = useState<Idiom[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  /**
   * @description
   * Initializes the idiom list using navigation params.
   * When idioms are available in `route.params`, set them as both
   * the full list and the initially filtered list.
   */
  useEffect(() => {
    if (route.params?.idioms) {
      const list = route.params.idioms;
      setIdioms(list);
      setFiltered(list);
      setLoading(false);
    }
  }, [route.params?.idioms]);

  /**
   * @description
   * Updates the filtered list of idioms in real-time as the
   * search query changes. Case-insensitive match on idiom name.
   */
  useEffect(() => {
    setFiltered(
      query ? idioms.filter(i => i.idiom.toLowerCase().includes(query.toLowerCase())) : idioms
    );
  }, [query, idioms]);

   /**
   * @function renderItem
   * @description
   * Renders each idiom item in a styled Card. Tapping an item navigates
   * to the idiom detail screen.
   *
   * @param {Idiom} item - Idiom object to render.
   * @param {number} index - Index of the idiom in the list.
   * @returns {JSX.Element} Rendered idiom card.
   */
  const renderItem = (item: Idiom, index: number) => (
    <Card key={item.idiom} style={styles.idiomCard}>
      <Card.Content>
        <TouchableOpacity
          onPress={() => navigation.navigate('IdiomDetail', {
            idiom: item,
            idiomIndex: index,
            source: 'allIdioms'
          })}
          activeOpacity={0.7}
          style={styles.idiomRow}
        >
          <View style={styles.singleIdiom} />
          <Text style={styles.idiomText}>{item.idiom}</Text>
          <FontAwesome6 name="star" size={22} color={COLORS.lightBulb} style={{ marginRight: 8 }} solid />
        </TouchableOpacity>
      </Card.Content>
    </Card>
  );

  return (
    <SearchableListScreen
      title="Your idioms"
      data={filtered}
      total={idioms.length}
      searchQuery={query}
      onSearch={setQuery}
      isLoading={loading}
      renderItem={renderItem}
      emptyMessage="No idioms match your search!"
      illustrationSource={require('../../../assets/images/vocabulary/noResults.png')}
      navigation={navigation}
    />
  );
}
