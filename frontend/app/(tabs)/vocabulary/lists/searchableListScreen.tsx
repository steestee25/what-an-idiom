/**
 * @module SearchableListScreen
 * @description
 * Generic and reusable component that renders a searchable list screen. It displays a search bar,
 * a dynamic list of items, and a fallback illustration when no results are found.
 * 
 * This component supports:
 * - A loading state with a spinner and informative text.
 * - Header navigation with a back button.
 * - A search bar for filtering the provided list.
 * - A dynamic chip showing the number of results displayed out of the total.
 * - Conditional rendering of either the list of items or a fallback illustration.
 * 
 * @template T - The type of item in the list.
 * 
 * @param {Props<T>} props - Props that control the behavior and appearance of the screen.
 * @returns {JSX.Element} A React component that displays a searchable list.
 */

import React from 'react';
import { View, ScrollView, ActivityIndicator, Image } from 'react-native';
import { Appbar, Searchbar, Text, Chip } from 'react-native-paper';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from '@/constants/theme';
import { styles } from '../../../../styles/vocabulary/components/lists/searchableListScreen.styles';
import { Props } from '@/types/vocabulary/components/lists/searchableListScreen';


export function SearchableListScreen<T>({
    title,
    data,
    total,
    searchQuery,
    onSearch,
    isLoading,
    renderItem,
    emptyMessage,
    illustrationSource,
    navigation,
}: Props<T>) {
    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={{ marginTop: 12 }}>Loading {title.toLowerCase()}...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <Appbar.Header>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title={title} titleStyle={styles.headerTitle}  />
            </Appbar.Header>

            {/* Search Bar */}
            <View style={styles.searchBarContainer}>
                <Searchbar
                    placeholder={`Search ${title.toLowerCase()}...`}
                    onChangeText={onSearch}
                    value={searchQuery}
                    inputStyle={{ fontFamily: 'ABeeZee-Medium' }}
                    style={styles.searchBar}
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
                        <Text style={styles.chipText}>Showing {data.length} of {total}</Text>
                    </Chip>
                </Text>
            </View>

            {/* Idiom or Collections List */}
            {data.length > 0 ? (
                <ScrollView contentContainerStyle={{ paddingHorizontal: 20, marginTop:"3%" }}>
                    {data.map(renderItem)}
                </ScrollView>
            ) : (
                <View style={styles.illustrationContainer}>
                    <Image source={illustrationSource} style={styles.illustration} resizeMode="contain" />
                    <Text variant="headlineSmall" style={styles.noCollectionsText}>{emptyMessage}</Text>
                </View>
            )}
        </View>
    );
}
