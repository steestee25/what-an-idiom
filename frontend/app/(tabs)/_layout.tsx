import * as React from 'react';
import { BottomNavigation, Provider as PaperProvider, MD3LightTheme as DefaultTheme } from 'react-native-paper';
import Feather from '@expo/vector-icons/Feather';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Home from './home/home';
import IdiomDetail from './home/idiomDetail';
import VocabularyRoute from './vocabulary/vocabulary';
import DiscoverRoute from './discover/discover';
import AllIdioms from './vocabulary/allIdioms';
import AllCollections from './vocabulary/allCollections';
import theme from '../../constants/theme';

type MainTabsProps = {
  navigation: NativeStackNavigationProp<any>;
};

const Stack = createNativeStackNavigator();

// Bottom Tab Navigator Component
function MainTabs({ navigation }: MainTabsProps) {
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
    home: () => <Home />,
    vocabulary: () => <VocabularyRoute navigation={navigation} />,
    discover: () => <DiscoverRoute />,
  });

  return (
    <BottomNavigation
      navigationState={{ index, routes }}
      onIndexChange={setIndex}
      renderScene={renderScene}
      renderIcon={renderIcon}
    />
  );
}

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabs} />
        <Stack.Screen name="IdiomDetail" component={IdiomDetail} />
        <Stack.Screen name="AllIdioms" component={AllIdioms} />
        <Stack.Screen name="AllCollections" component={AllCollections} />
      </Stack.Navigator>
    </PaperProvider>
  );
}