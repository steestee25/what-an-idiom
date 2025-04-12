import React from 'react';
import { View, Image } from 'react-native';
import { Text } from 'react-native-paper';
import { styles } from '../../../styles/home/idiomDetailError.styles';

import { IdiomDetailErrorProps } from '@/types';

export default function Error({ idiom }: IdiomDetailErrorProps) {
    return (
        <View style={styles.container}>
            <View style={styles.illustrationContainer}>
                <Image
                    source={require('../../../assets/images/home/error.png')}
                    style={styles.illustration}
                    resizeMode="contain"
                />
            </View>

            <Text variant="headlineSmall" style={styles.errorText}>
                This idiom <Text style={styles.highlightedIdiom}>{idiom}</Text> is either not recognized or is offensive.
            </Text>
        </View>
    );
}
