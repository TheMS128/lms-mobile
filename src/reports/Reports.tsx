import { useReportOptions } from 'lms-client';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';
import { QueryScreen } from '@/ui/QueryScreen';
import { ReportForm } from './ReportForm';

/** Раздел отчётов: главный экран деканата и отдельный раздел администратора. */
export function Reports() {
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <QueryScreen query={useReportOptions()}>{(options) => <ReportForm options={options} />}</QueryScreen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
});
