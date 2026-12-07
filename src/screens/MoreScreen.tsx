/**
 * The "More" tab: a hub for everything that is not a daily surface.
 *
 * A list of destinations rather than a set of extra tabs, because six or seven tabs
 * would crowd the bar and shrink the tap targets. Each row navigates within the
 * stack that wraps this screen, so the back gesture works as expected.
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { Card, NavRow, Screen, SectionTitle } from '../components/ui';
import { useSession } from '../auth/SessionProvider';
import { useAsync } from '../hooks/useAsync';
import { notificationApi } from '../services/endpoints';
import { colors, radius, space, styles, type } from '../theme';

const quickLinks = [
  { route: 'Fraud', label: 'Fraud alerts', detail: 'Review flagged activity' },
  { route: 'Loans', label: 'Loans', detail: 'Balances and instalments' },
  { route: 'Reports', label: 'Reports', detail: 'Statements and history' },
  { route: 'Assistant', label: 'Assistant', detail: 'Ask about your finances' },
] as const;

const localStyles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
});

export default function MoreScreen() {
  const navigation = useNavigation();
  const { user } = useSession();
  const unread = useAsync(() => notificationApi.unreadCount(), []);

  const go = (route: string) => () => {
    navigation.navigate(route as never);
  };

  return (
    <Screen>
      <Text style={type.title}>More</Text>
      {user ? (
        <Text style={[type.small, { marginTop: -space.sm }]}>
          {user.name}
          {user.email ? ` · ${user.email}` : ''}
        </Text>
      ) : null}

      <SectionTitle>Quick access</SectionTitle>
      <View style={localStyles.grid}>
        {quickLinks.map((item) => (
          <Pressable
            key={item.route}
            accessibilityRole="button"
            accessibilityLabel={`${item.label}. ${item.detail}`}
            onPress={go(item.route)}
            style={({ pressed }) => ({
              width: '48%',
              minHeight: 100,
              justifyContent: 'space-between',
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.md,
              padding: space.md,
              opacity: pressed ? 0.82 : 1,
            })}
          >
            <View style={styles.row}>
              <Text style={[type.subheading, styles.flex]}>{item.label}</Text>
              {item.route === 'Fraud' &&
              unread.data &&
              unread.data.unread > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{unread.data.unread}</Text>
                </View>
              ) : null}
            </View>
            <Text style={type.small}>{item.detail}</Text>
          </Pressable>
        ))}
      </View>

      <SectionTitle>Household & activity</SectionTitle>
      <Card>
        <NavRow label="Family" detail="Groups, members and invitations" onPress={go('Family')} />
        <View style={styles.separator} />
        <NavRow label="Notifications" onPress={go('Notifications')} />
        <View style={styles.separator} />
        <NavRow
          label="Automatic SMS detection"
          detail="Review incoming-message capture and pending items"
          onPress={go('SmsAuto')}
        />
      </Card>

      <SectionTitle>Account</SectionTitle>
      <Card>
        <NavRow label="Profile" onPress={go('Profile')} />
        <View style={styles.separator} />
        <NavRow
          label="Settings"
          detail="Session, fraud model and push registration"
          onPress={go('Settings')}
        />
      </Card>

      <SectionTitle>Data & application</SectionTitle>
      <Card>
        <NavRow
          label="Cloud backup"
          detail="Provider availability and recent backup activity"
          onPress={go('CloudBackup')}
        />
        <View style={styles.separator} />
        <NavRow label="About" detail="Application and environment details" onPress={go('About')} />
      </Card>
    </Screen>
  );
}
