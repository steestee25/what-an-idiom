/**
 * @module AllIdioms
 * @description This screen displays all idioms with search and filter functionality
 */

import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Appbar, Text, Card, Searchbar, FAB } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from "@/constants/theme";

export default function AllIdioms({ route, navigation }: { route: any; navigation: any }) {
  const [idioms, setIdioms] =  useState<string[]>([]);
  const [filteredIdioms, setFilteredIdioms] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Get data passed from the previous screen
  const { source, totalIdioms } = route.params || {};

  const fetchAllIdioms = async () => {
    setLoading(true);
    // Simulate a network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulated response with more idioms
    const response = [
      "Sharpest tool in the shed",
      "Break a leg",
      "Spill the beans",
      "Bite the bullet",
      "Piece of cake",
      "Hit the hay",
      "Under the weather",
      "Costs an arm and a leg",
      "It's raining cats and dogs",
      "Kill two birds with one stone",
      "Let the cat out of the bag",
      "A blessing in disguise",
      "Better late than never",
      "Easy as pie",
      "Get out of hand"
    ];
    
    setIdioms(response);
    setFilteredIdioms(response);
    setLoading(false);
  };

  useEffect(() => {
    fetchAllIdioms();
  }, []);

  useEffect(() => {
    if (searchQuery) {
      const filtered = idioms.filter(idiom =>
        idiom.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredIdioms(filtered);
    } else {
      setFilteredIdioms(idioms);
    }
  }, [searchQuery, idioms]);

  const handleIdiomPress = (idiom: string, index: number) => {
    navigation.navigate('IdiomDetail', {
      idiom: idiom,
      idiomIndex: index,
      source: 'allIdioms'
    });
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
    <View style={{ flex: 1 }}>
      {/* Header */}
      <Appbar.Header style={{ backgroundColor: COLORS.background, elevation: 0 }}>
        <Appbar.BackAction onPress={() => navigation.goBack()} />
        <Appbar.Content title="All Idioms" />
        <Appbar.Action 
          icon="filter-variant" 
          onPress={() => {
            // Handle filter action
            console.log('Filter pressed');
          }} 
        />
      </Appbar.Header>

      {/* Search Bar */}
      <View style={{ paddingHorizontal: 16, paddingVertical: 8, backgroundColor: COLORS.background }}>
        <Searchbar
          placeholder="Search idioms..."
          onChangeText={setSearchQuery}
          value={searchQuery}
          style={{ backgroundColor: COLORS.background, borderWidth: 1.5, borderColor: COLORS.primary}}
        />
      </View>

      {/* Results Info */}
      <View style={{ paddingHorizontal: 16, paddingBottom: 8, backgroundColor: COLORS.background }}>
        <Text style={{ color: COLORS.secondary, fontSize: 14 }}>
          Showing {filteredIdioms.length} of {idioms.length} idioms
        </Text>
      </View>

      {/* Idioms List */}
      <ScrollView style={{ flex: 1, backgroundColor:COLORS.background}} contentContainerStyle={{ padding: 16 }}>
        {filteredIdioms.map((idiom, index) => (
          <TouchableOpacity
            key={`${idiom}-${index}`}
            onPress={() => handleIdiomPress(idiom, index)}
            activeOpacity={0.7}
          >
            <Card style={{ marginBottom: 12, elevation: 2 }}>
              <Card.Content>
                <View style={{ 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  justifyContent: 'space-between' 
                }}>
                  <Text style={{ 
                    fontSize: 16, 
                    fontWeight: '500',
                    flex: 1,
                    color: COLORS.secondary 
                  }}>
                    {idiom}
                  </Text>
                  <FontAwesome6 
                    name="star" 
                    size={20} 
                    color={COLORS.lightBulb} 
                    style={{ marginLeft: 12 }} 
                    solid 
                  />
                </View>
              </Card.Content>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>

    </View>
  );
}