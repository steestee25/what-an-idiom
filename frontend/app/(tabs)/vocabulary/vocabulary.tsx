/**
 * @module Vocabulary
 * @description This module renders the list of most recent idioms added to favorite ones and public or private collections.
 * UI components include styled cards, icons, chips, and an interactive app bar. 
 */

import React, { useEffect, useState } from 'react';
import { View, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Appbar, Text, Card, Checkbox, IconButton, Button, Chip } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { COLORS } from "@/constants/theme";
import { styles } from '../../../styles/vocabulary/vocabulary.styles';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type VocabularyScreenNavigationProp = NativeStackNavigationProp<any, any>;

   export default function Vocabulary({ navigation }: { navigation: VocabularyScreenNavigationProp }) {
  const [idioms, setIdioms] = useState<string[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchIdioms = async () => {
    setLoading(true);
    // Simulate a network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    // Simulated response
    const response = [
      "Sharpest tool in the shed",
      "Break a leg",
      "Spill the beans",
      "Bite the bullet"
    ];
    setIdioms(response);
    setLoading(false);
  };

  const fetchCollections = async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    const response = [
      { icon: "cash-multiple", label: "Finance", verified: true },
      { icon: "emoticon-happy-outline", label: "Health", verified: true },
      { icon: "medal-outline", label: "Sport", verified: true }
    ];
    setCollections(response);
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([fetchIdioms(), fetchCollections()]);
      setLoading(false);
    };

    fetchData();
  }, []);

  const handleIdiomPress = (idiom: string, index: number) => {
    // Navigate to IdiomDetail screen and pass the idiom data
    navigation.navigate('IdiomDetail', {
      idiom: idiom,
      idiomIndex: index,
      // You can pass additional data here if needed
      source: 'vocabulary'
    });
  };


  const handleLoadAllPress = () => {
    // Navigate to AllIdioms screen
    navigation.navigate('AllIdioms', {
      // You can pass data if needed
      source: 'vocabulary',
      totalIdioms: idioms.length
    });
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator
          testID="loading-indicator"
          size="large"
          color={COLORS.primary}
        />
        <Text style={{ marginTop: 12 }}>Loading vocabulary...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* Appbar */}
      <Appbar.Header style={{ backgroundColor: COLORS.background, elevation: 0 }}>
        <Appbar.Content
          title="Vocabulary"
          titleStyle={[styles.headerTitle]}
        />
        <Appbar.Action icon="magnify" size={28} color={COLORS.secondary} style={{ paddingTop: 3 }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: 16, paddingHorizontal: 22 }}>
        {/* Idioms List */}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={styles.sectionTitle}>Idioms</Text>
        </View>
        <Card style={styles.idiomCard}>
          <Card.Content>
            {
              idioms.map((idiom, idx) => (
                <TouchableOpacity
                  key={idiom}
                  onPress={() => handleIdiomPress(idiom, idx)}
                  activeOpacity={0.7}
                  style={styles.idiomRow}
                >
                  <View style={{ width: 8, height: 32, marginRight: 8 }} />
                  <Text style={styles.idiomText}>{idiom}</Text>
                  <FontAwesome6 name="star" size={22} color={COLORS.lightBulb} style={{ marginLeft: 'auto' }} solid />
                </TouchableOpacity>
              ))
            }
          </Card.Content>
        </Card>

        {/* Load all button under the card */}
        <Button
          mode="contained"
          buttonColor={COLORS.primary}
          labelStyle={{ fontFamily: 'ABeeZee-Medium' }}
          style={styles.loadAllButton}
          onPress={handleLoadAllPress}
          contentStyle={{ flexDirection: 'row-reverse' }}
          icon={({ size, color }) => (
            <FontAwesome6
              name="arrow-right"
              size={size}
              color={color}
            />
          )}        >
          Load all
        </Button>

      </ScrollView>
    </View>
  );
}