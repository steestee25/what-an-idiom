/**
 * @module AllCollections
 * @description This module renders a screen displaying a list of vocabulary collections passed via navigation.
 * Users can view public/private, personal, and verified status of each collection.
 * 
 * It includes search filtering, loading feedback, and list rendering.
 */

import React, { useEffect, useState } from 'react';
import { View, ScrollView, ActivityIndicator, Image } from 'react-native';
import { Appbar, Text, Card, Chip, Searchbar } from 'react-native-paper';
import { useRoute, useNavigation } from '@react-navigation/native';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import { COLORS } from '@/constants/theme';
import { styles } from '../../../styles/vocabulary/allCollections.styles';
import { RouteProp } from '@react-navigation/native';
import { AllCollectionsRouteParams } from '@/types/vocabulary/collections';
/**
 * @function AllCollections
 * AllCollections component that renders a searchable list of vocabulary collections.
 *
 * @description
 * This screen provides functionality for:
 * - Displaying a list of collections passed through route parameters.
 * - Searching collections by name.
 *
 * @returns {JSX.Element} A React element representing the collections list screen.
 */
export default function AllCollections() {
    const navigation = useNavigation();
    const route = useRoute<RouteProp<{ params: AllCollectionsRouteParams }, 'params'>>();
    const { collections = [], totalCollections = 0 } = route.params || {};

    const [filteredCollections, setFilteredCollections] = useState(collections);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (collections.length) {
            setFilteredCollections(collections);
            setLoading(false);
        }
    }, [collections]);

    useEffect(() => {
        if (searchQuery) {
            const filtered = collections.filter(collection =>
                collection.name.toLowerCase().includes(searchQuery.toLowerCase())
            );
            setFilteredCollections(filtered);
        } else {
            setFilteredCollections(collections);
        }
    }, [searchQuery, collections]);

    if (loading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color={COLORS.primary} />
                <Text style={{ marginTop: 12 }}>Loading all collections...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            {/* Header */}
            <Appbar.Header>
                <Appbar.BackAction onPress={() => navigation.goBack()} />
                <Appbar.Content title="Your Collections" titleStyle={styles.headerTitle} />
            </Appbar.Header>

            {/* Search Bar */}
            <View style={styles.searchBarContainer}>
                <Searchbar
                    placeholder="Search collections..."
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
                        <Text style={styles.chipText}>
                            Showing {filteredCollections.length} of {totalCollections} collections
                        </Text>
                    </Chip>
                </Text>
            </View>

            {/* Collections List */}
            {filteredCollections.length > 0 ? (
                <ScrollView contentContainerStyle={styles.collectionsListContainer}>
                    {filteredCollections.map((collection, index) => (
                        <Card key={index} style={styles.collectionCard}>
                            <Card.Content>
                                <View style={styles.collectionTopRow}>
                                    <FontAwesome6
                                        name={collection.isPublic ? "lock-open" : "lock"}
                                        size={22}
                                        color={collection.isPublic ? COLORS.primary : COLORS.myGrey}
                                        solid
                                    />
                                    <Text variant="titleLarge" style={styles.collectionLabel}>
                                        {collection.name}
                                    </Text>
                                    <FontAwesome6
                                        name="star"
                                        size={22}
                                        color={COLORS.lightBulb}
                                        solid
                                        style={styles.starIcon}
                                    />
                                </View>

                                <View style={styles.chipRow}>
                                    {collection.isPersonal && (
                                        <Chip style={styles.personalChip}>
                                            <Text style={styles.personalChipText}>Personal</Text>
                                        </Chip>
                                    )}
                                    {collection.isCollectionVerified && (
                                        <Chip style={styles.verifiedChip}>
                                            <Text style={styles.verifiedChipText}>Verified</Text>
                                        </Chip>
                                    )}
                                </View>
                            </Card.Content>
                        </Card>
                    ))}
                </ScrollView>
            ) : (
                <View style={styles.illustrationContainer}>
                    <Image
                        source={require('../../../assets/images/vocabulary/noResults.png')}
                        style={styles.illustration}
                        resizeMode="contain"
                    />
                    <Text variant="headlineSmall" style={styles.noCollectionsText}>
                        No collections match your search!
                    </Text>
                </View>
            )}
        </View>
    );
}
