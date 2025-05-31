import React from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Card, Text } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { Idiom } from '@/types/vocabulary/idiom';
import { styles } from '@/styles/vocabulary/components/cards/idiomCard.styles';
import { COLORS } from '@/constants/theme';

type IdiomCardProps = {
  item: Idiom;
  index: number;
  onPress?: (item: Idiom, index: number) => void;
};

const IdiomCard: React.FC<IdiomCardProps> = ({ item, index, onPress }) => (
  <Card key={item.idiom} style={styles.idiomCard}>
    <Card.Content>
      <TouchableOpacity
        onPress={() => onPress?.(item, index)}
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

export default IdiomCard;
