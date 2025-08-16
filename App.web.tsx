import React from 'react';
import { Provider } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { store } from './src/store';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

const Stack = createStackNavigator();

const HomeScreen = () => {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🚗 eAutoSpares</Text>
        <Text style={styles.subtitle}>Auto Parts & Accessories</Text>
      </View>
      
      <View style={styles.content}>
        <Text style={styles.description}>
          Your React Native app is now running in the browser!
        </Text>
        
        <View style={styles.features}>
          <Text style={styles.featuresTitle}>✅ Features Working:</Text>
          <Text style={styles.feature}>• React Native Web rendering</Text>
          <Text style={styles.feature}>• Navigation system</Text>
          <Text style={styles.feature}>• Redux state management</Text>
          <Text style={styles.feature}>• Responsive styling</Text>
          <Text style={styles.feature}>• Hot reload enabled</Text>
        </View>
        
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Explore Auto Parts</Text>
        </TouchableOpacity>
        
        <Text style={styles.note}>
          Note: This is a web-optimized version. Some mobile-specific features may not be available.
        </Text>
      </View>
    </View>
  );
};

const App: React.FC = () => {
  return (
    <Provider store={store}>
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: '#e05c0b',
            },
            headerTintColor: '#ffffff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
          }}
        >
          <Stack.Screen 
            name="Home" 
            component={HomeScreen} 
            options={{ title: 'eAutoSpares - Web Version' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </Provider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#e05c0b',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#212121',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    maxWidth: 600,
    alignSelf: 'center',
    width: '100%',
  },
  description: {
    fontSize: 18,
    textAlign: 'center',
    color: '#616161',
    marginBottom: 30,
    lineHeight: 24,
  },
  features: {
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 12,
    marginBottom: 30,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 12,
  },
  feature: {
    fontSize: 15,
    color: '#616161',
    marginBottom: 6,
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#e05c0b',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 30,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  note: {
    fontSize: 14,
    textAlign: 'center',
    color: '#9e9e9e',
    fontStyle: 'italic',
    lineHeight: 18,
  },
});

export default App;