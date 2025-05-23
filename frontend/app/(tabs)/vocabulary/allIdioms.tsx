/**
 * @module AllIdioms
 * @description This screen displays all idioms with search and filter functionality
 */

import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Appbar, Text, Card, Searchbar, FAB } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from "@/constants/theme";
import { Idiom } from '@/types/vocabulary/idiom'; // Ensure this import is present
import { styles } from '../../../styles/vocabulary/allIdioms.styles';

export default function AllIdioms({ route, navigation }: { route: any; navigation: any }) {

  const [idioms, setIdioms] = useState<Idiom[]>([]);
  const [filteredIdioms, setFilteredIdioms] = useState<Idiom[]>([]);

  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Get data passed from the previous screen
  const { source, totalIdioms } = route.params || {};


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
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Header */}
      <Appbar.Header style={{ backgroundColor: COLORS.background, elevation: 0 }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content
          title="Your idioms"
          titleStyle={[styles.headerTitle]}
        />
      </Appbar.Header>

      {/* Search Bar */}
      <View style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
        <Searchbar
          placeholder="Search idioms..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={{ backgroundColor: COLORS.background, borderWidth: 1.5, borderColor: COLORS.primary }}
        />
      </View>

      {/* Results Info */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <Text style={{ color: COLORS.secondary, fontSize: 14 }}>
          Showing {filteredIdioms.length} of {idioms.length} idioms
        </Text>
      </View>

      {/* Idioms List */}
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {filteredIdioms.map((item, index) => (
          <TouchableOpacity
            key={item.idiom}
            onPress={() => handleIdiomPress(item.idiom, index, item)}
            activeOpacity={0.7}
          >
            <Card style={{ marginBottom: 12, backgroundColor: COLORS.cards }}>
              <Card.Content>
                <Text variant="titleMedium" style={{ fontFamily: 'ABeeZee-Medium' }}>
                  {item.idiom}
                </Text>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>


    </View>
  );
}