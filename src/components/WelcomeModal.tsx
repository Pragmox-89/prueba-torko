/** Modal de bienvenida de la versión de prueba — Prueba Torko. */

import { Text, View, StyleSheet } from 'react-native';
import { Card, PrimaryButton } from './UI';
import { Colors, Spacing, Radii, Typography } from '../theme/colors';

/** Milisegundos restantes como "mm:ss" (nunca negativo). */
function formatRemaining(ms: number): string {
  const safe = Math.max(0, ms);
  const minutes = Math.floor(safe / 60000);
  const seconds = Math.floor((safe % 60000) / 1000);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function WelcomeModal({
  remainingMs,
  onDismiss,
}: {
  remainingMs: number;
  onDismiss: () => void;
}) {
  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <Card style={styles.card}>
        <Text style={styles.gear}>⚙</Text>
        <Text style={[Typography.h2, styles.title]}>Bienvenido a Prueba Torko</Text>
        <Text style={[Typography.captionBold, styles.subtitle]}>
          Versión de prueba para tu taller
        </Text>
        <Text style={[Typography.body, styles.paragraph]}>
          Tienes 1 hora de uso GRATIS, sin costo ni compromiso. Explora clientes, vehículos,
          reparaciones y el envío de resúmenes por WhatsApp.
        </Text>

        <View style={styles.timerBlock}>
          <Text style={[Typography.captionBold, styles.timerLabel]}>⏱ Tiempo restante: </Text>
          <Text style={[Typography.h3, styles.timerValue]}>{formatRemaining(remainingMs)}</Text>
        </View>

        <PrimaryButton
          label="Comenzar a usar la app"
          icon="▶"
          onPress={onDismiss}
          style={styles.button}
        />

        <Text style={[Typography.caption, styles.contact]}>
          ¿Quieres personalizarla para tu negocio? Al terminar la prueba puedes escribirme por
          WhatsApp o correo. — Juan José, Pragmox Dev
        </Text>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9998, // debajo de TrialExpiredScreen (9999)
    flex: 1,
    backgroundColor: 'rgba(18, 20, 23, 0.96)', // Colors.bg #121417 con alpha
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignItems: 'center',
  },
  gear: { fontSize: 48, color: Colors.accent },
  title: { color: Colors.text, textAlign: 'center', marginTop: Spacing.sm },
  subtitle: { color: Colors.accent, textAlign: 'center', marginTop: Spacing.xs },
  paragraph: { color: Colors.textMuted, textAlign: 'center', marginTop: Spacing.md },
  timerBlock: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    width: '100%',
    backgroundColor: Colors.surface2,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radii.md,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.lg,
  },
  timerLabel: { color: Colors.textMuted },
  timerValue: { color: Colors.accent, fontVariant: ['tabular-nums'] },
  button: { width: '100%', marginTop: Spacing.lg },
  contact: { color: Colors.textDim, textAlign: 'center', marginTop: Spacing.md },
});
