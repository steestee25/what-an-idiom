/**
 * @module PreviewListScreen
 * @description 
 * This component displays a preview list section for either idioms or collections
 * on the Vocabulary screen. It shows up to 4 items and includes a "Load all" button
 * that allows users to navigate to the full list.
 * 
 * It conditionally renders idiom or collection cards based on the `type` prop,
 * and supports item press and full list navigation via callbacks.
 *
 * @param {PreviewListScreenProps} props - Props for rendering the preview list.
 * @returns {JSX.Element} A React component for previewing idioms or collections.
 */
import React from 'react';
import { View } from 'react-native';
import { Text, Button } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from '@/constants/theme';
import { styles } from '../../../../styles/vocabulary/components/lists/previewListScreen.styles';
import { PreviewListScreenProps } from '../../../../types/vocabulary/components/lists/previewListScreen';
import IdiomCard from '../components/cards/idiomCard';
import CollectionCard from '../components/cards/collectionCard';

const PreviewListScreen: React.FC<PreviewListScreenProps> = ({
    title,
    items,
    type,
    onItemPress,
    onLoadAllPress,
}) => {
    return (
        <>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', }}>
                <Text variant="headlineMedium" style={styles.sectionTitle}>{title}</Text>
            </View>

            {type === 'idiom' ? (
                <View>
                    {items.slice(0, 4).map((item, index) => (
                        <IdiomCard key={item.idiom} item={item} index={index} onPress={onItemPress} />
                    ))}
                </View>
            ) : (
                <View style={styles.collectionsWrapper}>
                    {items.slice(0, 4).map((collection, index) => (
                        <CollectionCard key={index} collection={collection} index={index} />
                    ))}
                </View>
            )}

            <View style={{ marginTop: 24 }}>
                <Button
                    mode="contained"
                    buttonColor={COLORS.primaryLighter}
                    labelStyle={{ fontFamily: 'ABeeZee-Medium' }}
                    style={[
                        styles.loadAllButton,
                        type === "collection" ? { marginBottom: "5%" } : null
                    ]} onPress={onLoadAllPress}
                    contentStyle={{ flexDirection: 'row-reverse' }}
                    icon={({ size, color }) => (
                        <FontAwesome6
                            name="arrow-right"
                            size={size}
                            color={color}
                        />
                    )}
                >
                    Load all
                </Button>
            </View>
        </>
    );
};

export default PreviewListScreen;
