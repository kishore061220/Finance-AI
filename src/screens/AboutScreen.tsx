import React from 'react';
import { Platform, Text } from 'react-native';

import { Card, LabeledValue, Screen, ScreenHeader } from '../components/ui';
import { API_BASE_URL } from '../config';
import { pushPlatform } from '../services/push';
import { type } from '../theme';

export default function AboutScreen() {
  return (
    <Screen>
      <ScreenHeader
        title="About"
        subtitle="Finance-AI helps you review spending, budgets and transaction alerts."
      />

      <Card title="Application">
        <Text style={type.body}>Finance-AI mobile client</Text>
        <Text style={type.small}>
          Financial information shown in the app is provided by your connected account.
        </Text>
      </Card>

      <Card title="Environment">
        <LabeledValue label="API base URL" value={API_BASE_URL} />
        <LabeledValue label="Platform" value={Platform.OS} />
        <LabeledValue label="Push platform" value={pushPlatform} />
      </Card>
    </Screen>
  );
}
