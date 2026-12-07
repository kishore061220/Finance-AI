import React from 'react';
import { Text, View } from 'react-native';

import {
  Card,
  EmptyState,
  ErrorState,
  Screen,
  ScreenHeader,
  Spinner,
  StatusPill,
} from '../components/ui';
import { useAsync } from '../hooks/useAsync';
import { formatDateTime } from '../lib/format';
import { backupApi } from '../services/endpoints';
import { colors, space, statusColor, styles, type } from '../theme';

export default function CloudBackupScreen() {
  const backups = useAsync(() => backupApi.list(), []);

  return (
    <Screen>
      <ScreenHeader
        title="Cloud backup"
        subtitle="Provider availability and recent backup activity."
      />

      {backups.initial ? <Spinner label="Checking backup status" /> : null}
      {backups.error && !backups.data ? (
        <ErrorState message={backups.error.message} onRetry={backups.reload} />
      ) : null}

      {backups.data ? (
        <>
          <Card title="Provider">
            <View style={styles.row}>
              <Text style={[type.body, styles.flex]}>
                {backups.data.provider ?? 'No provider configured'}
              </Text>
              <StatusPill
                label={backups.data.configured ? 'Configured' : 'Not configured'}
                color={backups.data.configured ? colors.positive : colors.warning}
              />
            </View>
            <Text style={type.small}>{backups.data.message}</Text>
          </Card>

          <Text style={type.subheading}>Recent activity</Text>
          {backups.data.items.length === 0 ? (
            <EmptyState
              title="No backup history"
              message="Completed and attempted backups will appear here."
            />
          ) : (
            backups.data.items.slice(0, 5).map((backup) => (
              <Card key={backup.id}>
                <View style={styles.row}>
                  <Text style={[type.body, styles.flex]}>{backup.provider}</Text>
                  <StatusPill label={backup.status} color={statusColor(backup.status)} />
                </View>
                <Text style={type.small}>
                  {backup.record_count ?? 0} records
                  {backup.completed_at ? ` · ${formatDateTime(backup.completed_at)}` : ''}
                </Text>
                {backup.error_message ? (
                  <Text style={[type.small, { color: colors.danger }]}>
                    {backup.error_message}
                  </Text>
                ) : null}
              </Card>
            ))
          )}
        </>
      ) : null}

      <Text style={[type.small, { marginTop: space.sm }]}>
        Backup creation and restore are not available in the current mobile client.
      </Text>
    </Screen>
  );
}
