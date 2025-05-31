/**
 * @module IdiomCard
 * @description 
 * This component renders a single idiom card used within list views on the vocabulary screen.
 * It visually represents an idiom with its name and a star icon, and supports
 * user interaction through press events.
 * 
 * The card is styled to align with the app’s visual theme and includes a tappable area that
 * triggers a callback for navigation to IdiomDetail screen.
 * 
 * @param {object} props - Component props.
 * @param {Idiom} props.item - The idiom object containing its text and metadata.
 * @param {number} props.index - The index of the idiom in the list.
 * @param {Function} [props.onPress] - Optional press handler triggered when the idiom is tapped.
 * 
 * @returns {JSX.Element} A styled, interactive card representing an idiom.
 */
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Idiom } from '@/types/vocabulary/idiom';
import { styles } from '@/styles/vocabulary/components/cards/idiomCard.styles';
import { COLORS } from '@/constants/theme';
import { IdiomCardProps } from '@/types/vocabulary/components/cards/idiomCard';

const IdiomCard: React.FC<IdiomCardProps> = ({ item, index, onPress }) => (
  <Card key={item.idiom} style={styles.idiomCard}>
    <Card.Content>
      <TouchableOpacity
        onPress={() => onPress?.(item, index)}
        activeOpacity={0.7}
        style={styles.idiomRow}
      >

        <View style={styles.singleIdiom} />

        {/* Idiom text */}
        <Text style={styles.idiomText}>{item.idiom}</Text>

        {/* Star icon indicating favorite */}
        <FontAwesome6 name="star" size={22} color={COLORS.lightBulb} style={{ marginRight: 8 }} solid />
      </TouchableOpacity>
    </Card.Content>
  </Card>
);

export default IdiomCard;
