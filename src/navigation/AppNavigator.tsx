import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState } from '@/store';
import { NavigationParams } from '@/types';

// Declare global navigation params for React Navigation
declare global {
  namespace ReactNavigation {
    interface RootParamList extends NavigationParams {}
  }
}

import HomeScreen from '@/screens/HomeScreen';
import BrandsListScreen from '@/screens/BrandsListScreen';
import ModelsListScreen from '@/screens/ModelsListScreen';
import SparePartsListScreen from '@/screens/SparePartsListScreen';
import SparePartDetailScreen from '@/screens/SparePartDetailScreen';
import CartScreen from '@/screens/CartScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import OrdersScreen from '@/screens/OrdersScreen';
import OrderDetailScreen from '@/screens/OrderDetailScreen';
import AuthScreen from '@/screens/AuthScreen';
import LoginScreen from '@/screens/LoginScreen';
import RegisterScreen from '@/screens/RegisterScreen';

import { lightTheme, darkTheme } from '@/constants/theme';

const Stack = createStackNavigator<NavigationParams>();
const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const MainTabNavigator = () => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const { items } = useSelector((state: RootState) => state.cart);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const getTabBarIcon = (routeName: string, focused: boolean, color: string, size: number) => {
    let iconName: string;
    let badge: number | undefined;

    switch (routeName) {
      case 'Home':
        iconName = focused ? 'home' : 'home-outline';
        break;
      case 'Catalog':
        iconName = focused ? 'car' : 'car-outline';
        break;
      case 'Cart':
        iconName = focused ? 'cart' : 'cart-outline';
        badge = items.length > 0 ? items.length : undefined;
        break;
      case 'Profile':
        iconName = focused ? 'account' : 'account-outline';
        break;
      default:
        iconName = 'circle';
    }

    return (
      <View style={{ position: 'relative' }}>
        <Icon name={iconName} size={size} color={color} />
        {badge && badge > 0 && (
          <View
            style={{
              position: 'absolute',
              right: -8,
              top: -4,
              backgroundColor: currentTheme.colors.error,
              borderRadius: 10,
              minWidth: 20,
              height: 20,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 2,
              borderColor: currentTheme.colors.surface,
            }}
          >
            <Text
              style={{
                color: currentTheme.colors.white,
                fontSize: 10,
                fontWeight: '600' as const,
                textAlign: 'center',
              }}
            >
              {badge > 99 ? '99+' : badge.toString()}
            </Text>
          </View>
        )}
      </View>
    );
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => 
          getTabBarIcon(route.name, focused, color, size),
        tabBarActiveTintColor: currentTheme.colors.primary,
        tabBarInactiveTintColor: currentTheme.colors.textSecondary,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600' as const,
          marginTop: -4,
          marginBottom: 4,
        },
        tabBarStyle: {
          backgroundColor: currentTheme.colors.surface,
          borderTopWidth: 1,
          borderTopColor: currentTheme.colors.borderLight,
          height: 88,
          paddingTop: 8,
          paddingBottom: 8,
          ...currentTheme.shadows.lg,
          elevation: 8,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
        headerStyle: {
          backgroundColor: currentTheme.colors.surface,
          borderBottomWidth: 1,
          borderBottomColor: currentTheme.colors.borderLight,
          ...currentTheme.shadows.sm,
        },
        headerTintColor: currentTheme.colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '700' as const,
          fontSize: 18,
          color: currentTheme.colors.textPrimary,
        },
        headerBackTitleVisible: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{
          title: 'Home',
          headerShown: false, // HomeScreen has custom header
        }}
      />
      <Tab.Screen 
        name="Catalog" 
        component={BrandsListScreen}
        options={{
          title: 'Browse',
          headerTitle: 'Browse Parts',
        }}
      />
      <Tab.Screen 
        name="Cart" 
        component={CartScreen}
        options={{
          title: 'Cart',
          headerShown: false, // CartScreen has custom header
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          title: 'Profile',
          headerTitle: 'My Profile',
        }}
      />
    </Tab.Navigator>
  );
};

const AuthNavigator = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Auth" component={AuthScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
};

const MainNavigator = () => {
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const defaultHeaderOptions = {
    headerStyle: {
      backgroundColor: currentTheme.colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: currentTheme.colors.borderLight,
      ...currentTheme.shadows.sm,
    },
    headerTintColor: currentTheme.colors.textPrimary,
    headerTitleStyle: {
      fontWeight: '700' as const,
      fontSize: 18,
      color: currentTheme.colors.textPrimary,
    },
    headerBackTitleVisible: false,
    headerLeftContainerStyle: {
      paddingLeft: 16,
    },
    headerRightContainerStyle: {
      paddingRight: 16,
    },
    cardStyleInterpolator: ({ current, layouts }: { current: any; layouts: any }) => {
      return {
        cardStyle: {
          transform: [
            {
              translateX: current.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [layouts.screen.width, 0],
              }),
            },
          ],
        },
      };
    },
  };

  return (
    <Stack.Navigator
      screenOptions={defaultHeaderOptions}
    >
      <Stack.Screen 
        name="MainTabs" 
        component={MainTabNavigator} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="BrandsList" 
        component={BrandsListScreen}
        options={{
          title: 'Select Brand',
          headerTitle: 'Choose Your Brand',
        }}
      />
      <Stack.Screen 
        name="ModelsList" 
        component={ModelsListScreen}
        options={({ route }) => ({
          title: `${route.params?.brandName} Models`,
          headerTitle: `${route.params?.brandName} Models`,
        })}
      />
      <Stack.Screen 
        name="SparePartsList" 
        component={SparePartsListScreen}
        options={({ route }) => ({
          title: `${route.params?.modelName} Parts`,
          headerTitle: `${route.params?.modelName} Parts`,
        })}
      />
      <Stack.Screen 
        name="SparePartDetail" 
        component={SparePartDetailScreen}
        options={{
          title: 'Part Details',
          headerTitle: 'Part Details',
        }}
      />
      <Stack.Screen 
        name="Orders" 
        component={OrdersScreen}
        options={{
          title: 'My Orders',
          headerTitle: 'Order History',
        }}
      />
      <Stack.Screen 
        name="OrderDetail" 
        component={OrderDetailScreen}
        options={{
          title: 'Order Details',
          headerTitle: 'Order Details',
        }}
      />
    </Stack.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { theme } = useSelector((state: RootState) => state.ui);
  const currentTheme = theme === 'light' ? lightTheme : darkTheme;

  const navigationTheme = {
    dark: theme === 'dark',
    colors: {
      primary: currentTheme.colors.primary,
      background: currentTheme.colors.background,
      card: currentTheme.colors.surface,
      text: currentTheme.colors.textPrimary,
      border: currentTheme.colors.border,
      notification: currentTheme.colors.primary,
    },
  };

  return (
    <NavigationContainer theme={navigationTheme}>
      {isAuthenticated ? <MainNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

export default AppNavigator;