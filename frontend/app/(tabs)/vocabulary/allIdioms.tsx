
/**
 * @module AllIdioms
 * @description This module renders a screen displaying a list of idiomatic expressions passed via navigation.
 * Users can search, scroll, and tap on any idiom to navigate to its detail view.
 * 
 * It includes search filtering, loading feedback, and list rendering.
 */
import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, Image, TouchableOpacity } from 'react-native';
import { Appbar, Text, Card, Searchbar, FAB, Chip } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from "@/constants/theme";
import { Idiom } from '@/types/vocabulary/idiom';
import { styles } from '../../../styles/vocabulary/allIdioms.styles';

/**
 * @function AllIdioms
 * AllIdioms component that renders a searchable list of idiomatic expressions.
 * 
 * @description
 * This screen provides functionality for:
 * - Displaying a list of idioms received via route parameters.
 * - Searching idioms using a search bar.
 * - Navigating to a detail view of a selected idiom.
 * 
 * 
 * @param {object} props - Navigation and route props passed by React Navigation.
 * @returns {JSX.Element} A React element representing the idioms list screen.
 */
export default function AllIdioms({ route, navigation }: { route: any; navigation: any }) {

  const [idioms, setIdioms] = useState<Idiom[]>([]);
  const [filteredIdioms, setFilteredIdioms] = useState<Idiom[]>([]);

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  {/* Initializes idioms from navigation route parameters.
   * Sets the initial list and filtered list of idioms. */}
  useEffect(() => {
    if (route.params?.idioms) {
      const idiomList = route.params.idioms as Idiom[];
      setIdioms(idiomList);
      setFilteredIdioms(idiomList);
      setLoading(false);
    }
  }, [route.params?.idioms]);

  {/* Filters idioms whenever the search query or idioms list changes.  */ }
  useEffect(() => {
    if (searchQuery) {
      const filtered = idioms.filter(idiom =>
        idiom.idiom.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredIdioms(filtered);
    } else {
      setFilteredIdioms(idioms);
    }
  }, [searchQuery, idioms]);

  /**
  * Navigates to the idiom detail screen for the selected idiom.
  * 
  * @param {string} idiom - The idiom string.
  * @param {number} index - Index of the idiom in the list.
  * @param {Idiom} item - The idiom object.
  */
  const handleIdiomPress = (idiom: string, index: number, item: Idiom) => {
    navigation.navigate('IdiomDetail', {
      idiom: item,
      idiomIndex: index,
      source: 'allIdioms'
    })
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 12 }}>Loading all idioms...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <Appbar.Header>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content
          title="Your idioms"
          titleStyle={[styles.headerTitle]}
        />
      </Appbar.Header>

      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <Searchbar
          placeholder="Search idioms..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={styles.searchBar}
          inputStyle={{ fontFamily: 'ABeeZee-Medium' }}
          icon={() => (
            <FontAwesome6
              name="magnifying-glass"
              size={20}
              color={COLORS.secondary}
              style={{ marginLeft: 10 }}
              solid
            />
          )}

        />
      </View>

      {/* Results Info */}
      <View style={styles.resultsContainer}>
        <Text style={{ color: COLORS.secondary, fontSize: 14 }}>
          <Chip style={styles.chip}>
            <Text style={styles.chipText}>Showing {filteredIdioms.length} of {idioms.length} idioms</Text>
          </Chip>
        </Text>
      </View>

      {/* Idioms List */}
      {filteredIdioms.length > 0 ? (
        <ScrollView contentContainerStyle={styles.idiomsListContainer}>
          <Card style={styles.idiomCard}>
            <Card.Content>
              {filteredIdioms.map((item, index) => (
                <TouchableOpacity
                  key={item.idiom}
                  onPress={() => handleIdiomPress(item.idiom, index, item)}
                  activeOpacity={0.7}
                  style={styles.idiomRow}
                >
                  <View style={styles.singleIdiom} />
                  <Text style={styles.idiomText}>{item.idiom}</Text>
                  <FontAwesome6 name="star" size={22} color={COLORS.lightBulb} style={{ marginRight: 8 }} solid />
                </TouchableOpacity>
              ))}
            </Card.Content>
          </Card>
        </ScrollView>

      ) : (
        <View style={styles.illustrationContainer}>
          {/* No Results Illustration */}
          <Image
            source={require('../../../assets/images/vocabulary/noResults.png')}
            style={styles.illustration}
            resizeMode="contain"
          />
          <Text variant="headlineSmall" style={styles.noIdiomsText}>
            No idioms match your search!
          </Text>
        </View>
      )}

    </View>
  );
}