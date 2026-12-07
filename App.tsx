/**
 * App entry: guarded navigation.
 *
 * The stack is split into `auth` and `app`. Which stack renders depends solely
 * on `SessionStatus`. The session itself decides what to do when a token is
 * present or when Firebase/dev auth is the chosen provider.
 *
 * The app navigator uses tabs for the daily surfaces (dashboard, transactions,
 * budgets) and a stack for the things that are drilled into (loans detail). A
 * direct navigation to an in-app route is impossible while status is anonymous.
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SessionProvider, useSession } from './src/auth/SessionProvider';
import { Spinner } from './src/components/ui';
import { TabIcon } from './src/components/TabIcon';
import { colors } from './src/theme';

import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import BudgetsScreen from './src/screens/BudgetsScreen';
import FraudScreen from './src/screens/FraudScreen';
import LoansScreen from './src/screens/LoansScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import CaptureScreen from './src/screens/CaptureScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import MoreScreen from './src/screens/MoreScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import FamilyScreen from './src/screens/FamilyScreen';
import AssistantScreen from './src/screens/AssistantScreen';
import SmsAutoScreen from './src/screens/SmsAutoScreen';
import CloudBackupScreen from './src/screens/CloudBackupScreen';
import AboutScreen from './src/screens/AboutScreen';

const AuthStack = createNativeStackNavigator();
const AppTab = createBottomTabNavigator();
const MoreStackNavigator = createNativeStackNavigator();

type TabIconOptions = { color: string; focused: boolean; size: number };

function HomeTabIcon({ color, focused }: TabIconOptions) {
  return <TabIcon name="home" color={color} focused={focused} />;
}

function TransactionsTabIcon({ color, focused }: TabIconOptions) {
  return <TabIcon name="transactions" color={color} focused={focused} />;
}

function CaptureTabIcon({ color, focused }: TabIconOptions) {
  return <TabIcon name="capture" color={color} focused={focused} />;
}

function BudgetsTabIcon({ color, focused }: TabIconOptions) {
  return <TabIcon name="budgets" color={color} focused={focused} />;
}

function MoreTabIcon({ color, focused }: TabIconOptions) {
  return <TabIcon name="more" color={color} focused={focused} />;
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
    </AuthStack.Navigator>
  );
}

/**
 * The hub stack.
 *
 * Named screens rather than the tab screens' own names, so `More` navigating to
 * `Profile` cannot collide with a `Profile` screen registered elsewhere.
 */
function MoreStack() {
  return (
    <MoreStackNavigator.Navigator
      screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
    >
      <MoreStackNavigator.Screen name="MoreHome" component={MoreScreen} />
      <MoreStackNavigator.Screen name="Fraud" component={FraudScreen} />
      <MoreStackNavigator.Screen name="Loans" component={LoansScreen} />
      <MoreStackNavigator.Screen name="Notifications" component={NotificationsScreen} />
      <MoreStackNavigator.Screen name="Profile" component={ProfileScreen} />
      <MoreStackNavigator.Screen name="Settings" component={SettingsScreen} />
      <MoreStackNavigator.Screen name="Reports" component={ReportsScreen} />
      <MoreStackNavigator.Screen name="Family" component={FamilyScreen} />
      <MoreStackNavigator.Screen name="Assistant" component={AssistantScreen} />
      <MoreStackNavigator.Screen name="SmsAuto" component={SmsAutoScreen} />
      <MoreStackNavigator.Screen name="CloudBackup" component={CloudBackupScreen} />
      <MoreStackNavigator.Screen name="About" component={AboutScreen} />
    </MoreStackNavigator.Navigator>
  );
}

function AppTabs() {
  return (
    <AppTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: colors.primary,
          borderTopColor: colors.primary,
          minHeight: 62,
          paddingTop: 5,
          paddingBottom: 4,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: 1,
        },
        tabBarActiveTintColor: colors.beige,
        tabBarInactiveTintColor: colors.navInactive,
      }}
    >
      <AppTab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: 'Home', tabBarIcon: HomeTabIcon }}
      />
      <AppTab.Screen
        name="Transactions"
        component={TransactionsScreen}
        options={{ tabBarIcon: TransactionsTabIcon }}
      />
      <AppTab.Screen
        name="Capture"
        component={CaptureScreen}
        options={{ tabBarIcon: CaptureTabIcon }}
      />
      <AppTab.Screen
        name="Budgets"
        component={BudgetsScreen}
        options={{ tabBarIcon: BudgetsTabIcon }}
      />
      <AppTab.Screen
        name="More"
        component={MoreStack}
        options={{ tabBarIcon: MoreTabIcon }}
      />
    </AppTab.Navigator>
  );
}

function RootNavigator() {
  const { status } = useSession();
  if (status === 'loading') {
    return <Spinner label="Signing you in" />;
  }
  return status === 'authenticated' ? <AppTabs /> : <AuthNavigator />;
}

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.canvas,
    card: colors.surface,
    text: colors.text,
    border: colors.border,
    primary: colors.primary,
    notification: colors.danger,
  },
};

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SessionProvider>
        <NavigationContainer theme={navTheme}>
          <RootNavigator />
        </NavigationContainer>
      </SessionProvider>
    </SafeAreaProvider>
  );
}

export default App;
