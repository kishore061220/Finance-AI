import React from 'react';
import { StyleSheet, View } from 'react-native';

import { radius } from '../theme';

type TabIconName = 'home' | 'transactions' | 'capture' | 'budgets' | 'more';

interface TabIconProps {
  name: TabIconName;
  color: string;
  focused: boolean;
}

const iconStyles = StyleSheet.create({
  container: {
    width: 32,
    height: 27,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focused: {
    backgroundColor: 'rgba(200, 121, 44, 0.20)',
  },
  home: {
    width: 19,
    height: 19,
    justifyContent: 'flex-end',
  },
  roof: {
    position: 'absolute',
    top: 1,
    width: 10,
    height: 2,
    borderRadius: radius.pill,
  },
  roofLeft: {
    left: 3,
  },
  roofRight: {
    right: 3,
  },
  house: {
    width: 13,
    height: 10,
    alignSelf: 'center',
    borderWidth: 1.8,
    borderTopWidth: 0,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  door: {
    width: 4,
    height: 6,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
    borderWidth: 1.5,
    borderBottomWidth: 0,
  },
  transactionList: {
    width: 19,
    gap: 3,
  },
  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  transactionDot: {
    width: 3,
    height: 3,
    borderRadius: radius.pill,
  },
  transactionLine: {
    flex: 1,
    height: 2,
    borderRadius: radius.pill,
  },
  camera: {
    width: 19,
    height: 13,
    borderRadius: 3,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraTop: {
    position: 'absolute',
    top: -4,
    left: 3,
    width: 7,
    height: 3,
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  cameraLens: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    borderWidth: 1.6,
  },
  wallet: {
    width: 19,
    height: 14,
    borderRadius: 3,
    borderWidth: 1.8,
    justifyContent: 'center',
  },
  walletFlap: {
    position: 'absolute',
    right: -2,
    top: 3,
    width: 7,
    height: 6,
    borderTopLeftRadius: 2,
    borderBottomLeftRadius: 2,
    borderWidth: 1.5,
    borderRightWidth: 0,
  },
  walletDot: {
    width: 2,
    height: 2,
    borderRadius: radius.pill,
    marginLeft: 3,
  },
  moreDots: {
    flexDirection: 'row',
    gap: 3,
  },
  moreDot: {
    width: 4,
    height: 4,
    borderRadius: radius.pill,
  },
});

export function TabIcon({ name, color, focused }: TabIconProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      pointerEvents="none"
      style={[iconStyles.container, focused && iconStyles.focused]}
    >
      {name === 'home' ? (
        <View style={iconStyles.home}>
          <View
            style={[
              iconStyles.roof,
              iconStyles.roofLeft,
              { backgroundColor: color, transform: [{ rotate: '45deg' }] },
            ]}
          />
          <View
            style={[
              iconStyles.roof,
              iconStyles.roofRight,
              { backgroundColor: color, transform: [{ rotate: '-45deg' }] },
            ]}
          />
          <View style={[iconStyles.house, { borderColor: color }]}>
            <View style={[iconStyles.door, { borderColor: color }]} />
          </View>
        </View>
      ) : null}

      {name === 'transactions' ? (
        <View style={iconStyles.transactionList}>
          {[0, 1, 2].map((item) => (
            <View key={item} style={iconStyles.transactionRow}>
              <View style={[iconStyles.transactionDot, { backgroundColor: color }]} />
              <View style={[iconStyles.transactionLine, { backgroundColor: color }]} />
            </View>
          ))}
        </View>
      ) : null}

      {name === 'capture' ? (
        <View style={[iconStyles.camera, { borderColor: color }]}>
          <View style={[iconStyles.cameraTop, { backgroundColor: color }]} />
          <View style={[iconStyles.cameraLens, { borderColor: color }]} />
        </View>
      ) : null}

      {name === 'budgets' ? (
        <View style={[iconStyles.wallet, { borderColor: color }]}>
          <View style={[iconStyles.walletFlap, { borderColor: color }]} />
          <View style={[iconStyles.walletDot, { backgroundColor: color }]} />
        </View>
      ) : null}

      {name === 'more' ? (
        <View style={iconStyles.moreDots}>
          {[0, 1, 2].map((item) => (
            <View key={item} style={[iconStyles.moreDot, { backgroundColor: color }]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}
