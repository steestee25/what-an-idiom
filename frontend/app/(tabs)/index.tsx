import React from 'react';
import {View} from 'react-native'

import { Redirect } from 'expo-router'

export default function index() {
  return <Redirect href="/(tabs)/home/home" />;
}