import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Appbar, Text, Card, Button } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from "@/constants/theme";
import { styles } from '../../../styles/vocabulary/vocabulary.styles';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '@clerk/clerk-expo';
import { getVocabulary } from '../../../api/home/vocabulary';

type VocabularyScreenNavigationProp = NativeStackNavigationProp<any, any>;

type Idiom = {
  idiom: string;
  isIdiomVerified: boolean;
  sourceLanguage: string;
  targetLanguage: string;
  translations: any[];
};

export default function Vocabulary({ navigation }: { navigation: VocabularyScreenNavigationProp }) {
  const [vocabulary, setVocabulary] = useState<Idiom[]>([]);
  const [loading, setLoading] = useState(true);
  const { getToken } = useAuth();

  const handleFetch = async () => {
    try {
      const token = await getToken();
      const response = await getVocabulary(token, "eng", "ita");
      setVocabulary(response);
      console.log("Vocabulary fetched successfully:", response);
    } catch (error) {
      console.error("Error fetching vocabulary:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleFetch();
  }, []);

  const handleIdiomPress = (idiom: string, index: number) => {
    navigation.navigate('IdiomDetail', {
      idiom,
      idiomIndex: index,
      source: 'vocabulary'
    });
  };

  const handleLoadAllPress = () => {
    navigation.navigate('AllIdioms', {
      source: 'vocabulary',
      totalIdioms: vocabulary.length
    });
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ marginTop: 12 }}>Loading vocabulary...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Appbar.Header style={{ backgroundColor: COLORS.background, elevation: 0 }}>
        <Appbar.Content
          title="Vocabulary"
          titleStyle={[styles.headerTitle]}
        />
        <Appbar.Action icon="magnify" size={28} color={COLORS.secondary} style={{ paddingTop: 3 }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={{ padding: 16, paddingHorizontal: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={styles.sectionTitle}>Idioms</Text>
        </View>

        <Card style={styles.idiomCard}>
          <Card.Content>
            {
              vocabulary.slice(0, 4).map((item, idx) => (
                <TouchableOpacity
                  key={item.idiom}
                  onPress={() => handleIdiomPress(item.idiom, idx)}
                  activeOpacity={0.7}
                  style={styles.idiomRow}
                >
                  <View style={{ width: 8, height: 32, marginRight: 8 }} />
                  <Text style={styles.idiomText}>{item.idiom}</Text>
                  <FontAwesome6 name="star" size={22} color={COLORS.lightBulb} style={{ marginLeft: 'auto' }} solid />
                </TouchableOpacity>
              ))
            }
          </Card.Content>
        </Card>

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
          )}>
          Load all
        </Button>
      </ScrollView>
    </View>
  );
}
