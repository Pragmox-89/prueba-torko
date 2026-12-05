/**
 * TrialExpiredScreen — pantalla de bloqueo al expirar la prueba de 1 hora (app demo).
 * Capa absoluta sobre cualquier UI: sin botón de cerrar, sin descarte, sin retorno.
 * Única salida: contactar al desarrollador por WhatsApp o correo.
 */

import React from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Card, PrimaryButton, SecondaryButton } from './UI';
import { Colors, Spacing, Typography } from '../theme/colors';

const CONTACT_MESSAGE =
  'Hola Juan José, probé TORKO y quiero una prueba más larga o desarrollar mi propia aplicación.';

const WHATSAPP_URL = `https://wa.me/51918417993?text=${encodeURIComponent(CONTACT_MESSAGE)}`;

const MAILTO_URL =
  `mailto:Pragmox.89@gmail.com?subject=${encodeURIComponent('Quiero una prueba más larga de TORKO')}` +
  `&body=${encodeURIComponent(CONTACT_MESSAGE)}`;

const openURL = (url: string) => {
  Linking.openURL(url).catch(() => {});
};

export function TrialExpiredScreen() {
  return (
    <View accessibilityLabel="Pantalla de fin de prueba" style={styles.lock}>
      <Text style={styles.gear}>⚙</Text>
      <Text style={styles.title}>Prueba finalizada</Text>
      <Text style={styles.message}>
        Tu período de prueba de 1 hora de TORKO ha terminado. Escríbenos para continuar.
      </Text>

      <Card style={styles.card}>
        <Text style={styles.cardText}>
          ¿Quieres una prueba más larga o tu propia aplicación a medida? Escríbenos y conversamos.
        </Text>
        <PrimaryButton
          label="Escribir por WhatsApp"
          icon="💬"
          onPress={() => openURL(WHATSAPP_URL)}
        />
        <SecondaryButton
          label="Enviar correo"
          icon="✉"
          style={styles.secondaryButton}
          onPress={() => openURL(MAILTO_URL)}
        />
        <Text style={styles.fallback}>
          WhatsApp +51 918 417 993 · Pragmox.89@gmail.com
        </Text>
      </Card>

      <Text style={styles.signature}>Juan José — Pragmox Dev · Lima, Perú</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lock: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    flex: 1,
    backgroundColor: Colors.bg,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  gear: {
    fontSize: 56,
    color: Colors.accent,
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.h2,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  message: {
    ...Typography.body,
    color: Colors.textMuted,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  card: {
    width: '100%',
  },
  cardText: {
    ...Typography.body,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.lg,
  },
  secondaryButton: {
    marginTop: Spacing.sm,
  },
  fallback: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.md,
  },
  signature: {
    ...Typography.captionBold,
    color: Colors.textDim,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
});
