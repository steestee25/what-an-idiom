import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

type RootStackParamList = {
    Home: undefined;
    IdiomDetail: { idiom: string };
};

export type NavigationProp = NativeStackNavigationProp<RootStackParamList>;
