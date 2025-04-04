import * as React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import { BottomNavigation, Provider as PaperProvider, MD3LightTheme as DefaultTheme } from 'react-native-paper';
import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import HomeRoute from './home'; // Importing HomeRoute from index.tsx
import VocabularyRoute from './vocabulary'; // Importing VocabularyRoute from vocabulary.tsx
import DiscoverRoute from './index'; // Importing DiscoverRoute from index.tsx

import theme from '../../constants/theme'; 

export default function App() {
  const [index, setIndex] = React.useState(0);
  const [routes] = React.useState([
    { key: 'home', title: 'Home', icon: 'home' },
    { key: 'vocabulary', title: 'Vocabulary', icon: 'book-open' },
    { key: 'discover', title: 'Discover', icon: 'travel-explore' },
  ]);

  const renderIcon = ({
    route,
    focused,
    color,
  }: {
    route: { key: string; title: string; icon: string };
    focused: boolean;
    color: string;
  }) => {
    const iconSize = focused ? 24 : 20;
    switch (route.key) {
      case 'home':
        return <Feather name="home" size={iconSize} color={color} />;
      case 'vocabulary':
        return <Feather name="book-open" size={iconSize} color={color} />;
      case 'discover':
        return <MaterialIcons name="travel-explore" size={iconSize} color={color} />;
      default:
        return null;
    }
  };

  const renderScene = BottomNavigation.SceneMap({
    home: HomeRoute,
    vocabulary: VocabularyRoute,
    discover: DiscoverRoute,
  });

  return (
    <PaperProvider theme={theme}>
      <BottomNavigation
        navigationState={{ index, routes }}
        onIndexChange={setIndex}
        renderScene={renderScene}
        renderIcon={renderIcon}
      />
    </PaperProvider>
  );
}

