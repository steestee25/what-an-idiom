/**
 * This is the main entry point of the application.
 * @module
 * 
 * 
 */

import { Redirect } from 'expo-router'

export default function index() {
  return <Redirect href="/(auth)/login" />;
}