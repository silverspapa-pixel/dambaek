import { StyleSheet, View } from 'react-native';

import { AppText, Card, Screen } from '@/components';
import { CHARTER, CHARTER_HEADLINE } from '@/constants/charter';
import { spacing } from '@/theme';

export default function Charter() {
  return (
    <Screen>
      <AppText variant="title">정직 헌장</AppText>
      <AppText tone="secondary">{CHARTER_HEADLINE}</AppText>
      <Card>
        {CHARTER.map((item, i) => (
          <View key={i} style={styles.item}>
            <AppText variant="heading" tone="accent" style={styles.num}>
              {i + 1}
            </AppText>
            <AppText style={styles.flex}>{item}</AppText>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', gap: spacing.md, paddingVertical: spacing.sm },
  num: { width: 20 },
  flex: { flex: 1 },
});
