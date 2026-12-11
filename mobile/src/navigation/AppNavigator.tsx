import React from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useMobileApp } from '../context/MobileAppContext';
import { LoginScreen } from '../screens/LoginScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { CatalogScreen } from '../screens/CatalogScreen';
import { MyLibraryScreen } from '../screens/MyLibraryScreen';
import { ScannerScreen } from '../screens/ScannerScreen';
import { LibrarianDeskScreen } from '../screens/LibrarianDeskScreen';
import { AdminConsoleScreen } from '../screens/AdminConsoleScreen';
import { BookDetailsScreen } from '../screens/BookDetailsScreen';
import { DigitalReaderScreen } from '../screens/DigitalReaderScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { COLORS } from '../theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const sharedTabBarStyle = {
  borderTopWidth: 2,
  borderTopColor: COLORS.black,
  backgroundColor: COLORS.white,
  height: 62,
  paddingBottom: 8,
  paddingTop: 6,
};

function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.black,
        tabBarInactiveTintColor: COLORS.slate400,
        tabBarStyle: sharedTabBarStyle,
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'grid-outline';
          if (route.name === 'AdminOverview') iconName = 'grid-outline';
          else if (route.name === 'AdminBooks') iconName = 'book-outline';
          else if (route.name === 'AdminUsers') iconName = 'people-outline';
          else if (route.name === 'Scanner') iconName = 'qr-code-outline';
          else if (route.name === 'AdminSettings') iconName = 'settings-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="AdminOverview" options={{ title: 'Console' }}>
        {(props) => <AdminConsoleScreen {...props} initialSection="overview" />}
      </Tab.Screen>
      <Tab.Screen name="AdminBooks" options={{ title: 'Books' }}>
        {(props) => <AdminConsoleScreen {...props} initialSection="catalog" />}
      </Tab.Screen>
      <Tab.Screen name="AdminUsers" options={{ title: 'Users' }}>
        {(props) => <AdminConsoleScreen {...props} initialSection="users" />}
      </Tab.Screen>
      <Tab.Screen name="Scanner" component={ScannerScreen} />
      <Tab.Screen name="AdminSettings" options={{ title: 'Settings' }}>
        {(props) => <AdminConsoleScreen {...props} initialSection="settings" />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function StudentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.black,
        tabBarInactiveTintColor: COLORS.slate400,
        tabBarStyle: sharedTabBarStyle,
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';
          if (route.name === 'Home') iconName = 'home-outline';
          else if (route.name === 'Catalog') iconName = 'search-outline';
          else if (route.name === 'MyLibrary') iconName = 'library-outline';
          else if (route.name === 'Scanner') iconName = 'qr-code-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Catalog" component={CatalogScreen} />
      <Tab.Screen
        name="MyLibrary"
        component={MyLibraryScreen}
        options={{ title: 'My Library' }}
      />
      <Tab.Screen name="Scanner" component={ScannerScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function LibrarianTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.black,
        tabBarInactiveTintColor: COLORS.slate400,
        tabBarStyle: sharedTabBarStyle,
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'albums-outline';
          if (route.name === 'Desk') iconName = 'swap-horizontal-outline';
          else if (route.name === 'Scanner') iconName = 'qr-code-outline';
          else if (route.name === 'Catalog') iconName = 'book-outline';
          else if (route.name === 'Profile') iconName = 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Desk"
        component={LibrarianDeskScreen}
        options={{ title: 'Circulation' }}
      />
      <Tab.Screen name="Scanner" component={ScannerScreen} />
      <Tab.Screen name="Catalog" component={CatalogScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export const AppNavigator: React.FC = () => {
  const { currentUser, isHydrating } = useMobileApp();

  if (isHydrating) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: COLORS.white,
        }}
      >
        <ActivityIndicator size="large" color={COLORS.black} />
      </View>
    );
  }

  const MainTabComponent =
    currentUser?.role === 'admin'
      ? AdminTabs
      : currentUser?.role === 'librarian'
      ? LibrarianTabs
      : StudentTabs;

  return (
    <NavigationContainer>
      {!currentUser ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.white },
            headerTintColor: COLORS.black,
            headerTitleStyle: { fontWeight: '800' },
          }}
        >
          <Stack.Screen
            name="MainTabs"
            component={MainTabComponent}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BookDetails"
            component={BookDetailsScreen as React.ComponentType<any>}
            options={{ title: 'Book Details' }}
          />
          <Stack.Screen
            name="DigitalReader"
            component={DigitalReaderScreen as React.ComponentType<any>}
            options={{ title: 'Digital Reader' }}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
};
