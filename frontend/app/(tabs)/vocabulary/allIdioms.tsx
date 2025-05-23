/**
 * @module AllIdioms
 * @description This screen displays all favorite idioms of a user with search functionality
 */

import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Appbar, Text, Card, Searchbar, FAB, Chip } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from "@/constants/theme";
import { Idiom } from '@/types/vocabulary/idiom';
import { styles } from '../../../styles/vocabulary/allIdioms.styles';

export default function AllIdioms({ route, navigation }: { route: any; navigation: any }) {

  const [idioms, setIdioms] = useState<Idiom[]>([]);
  const [filteredIdioms, setFilteredIdioms] = useState<Idiom[]>([]);

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (route.params?.idioms) {
      const idiomList = route.params.idioms as Idiom[];
      setIdioms(idiomList);
      setFilteredIdioms(idiomList);
      setLoading(false);
    }
  }, [route.params?.idioms]);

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
      <ScrollView contentContainerStyle={styles.idiomsListContainer}>
        {filteredIdioms.map((item, index) => (
          <TouchableOpacity
            key={item.idiom}
            onPress={() => handleIdiomPress(item.idiom, index, item)}
            activeOpacity={0.94}
          >
            <Card style={styles.idiomCard}>
              <Card.Content style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text variant="titleMedium" style={{ fontFamily: 'ABeeZee-Medium', color: COLORS.secondary }}>
                  {item.idiom}
                </Text>
                <FontAwesome6 name="star" size={22} color={COLORS.lightBulb} style={{ marginLeft: 16 }} solid />
              </Card.Content>
            </Card>
          </TouchableOpacity>
        ))}

      </ScrollView>


    </View>
  );
}