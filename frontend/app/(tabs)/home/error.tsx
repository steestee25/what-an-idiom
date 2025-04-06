import React from 'react';
import { View, Image } from 'react-native';
import { Text } from 'react-native-paper';
import { COLORS } from '@/constants/theme';
import { styles } from '../../../styles/idiomDetailError.styles';

// Define the type for the props
interface ErrorProps {
    idiom: string;  
}

const Error: React.FC<ErrorProps> = ({ idiom }) => {
    return (
        <View style={styles.container}>
            <View style={styles.illustrationContainer}>
                <Image
                    source={require('../../../assets/images/error.png')}
                    style={styles.illustration}
                    resizeMode="contain"
                />
            </View>

            <Text variant="headlineSmall" style={styles.errorText}>
                This idiom <Text style={styles.highlightedIdiom}>{idiom}</Text> is either not recognized or is offensive.
            </Text>

        </View>
    );
};

export default Error;
