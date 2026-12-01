/** Ruta /cliente-detalle — ficha completa de un cliente del taller */

import React, { useState } from 'react';
import { Text, View, Image, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useApp, useClient, useRepairOrders, useHydrated } from '../context/AppContext';
import { useConfirm } from '../components/ConfirmDialog';
import { AppTopBar } from '../components/AppTopBar';
import {
  SafeArea,
  Screen,
  Card,
  PrimaryButton,
  SecondaryButton,
  GhostButton,
  Input,
  Row,
  Col,
  EmptyState,
  GearSpinner,
} from '../components/UI';
import { Colors, Spacing, Typography } from '../theme/colors';
import { formatKm, formatDate, generateId } from '../utils/helpers';
import { RepairOrder, Client } from '../types';

export default function ClienteDetalleScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ clientId?: string }>();
  const { state, dispatch, showToast } = useApp();
  const client = useClient(params.clientId ?? '');
  const repairs = useRepairOrders(params.clientId);
  const hydrated = useHydrated();
  const { confirm, confirmDialog } = useConfirm();
  const [showRepairForm, setShowRepairForm] = useState(false);

  if (!hydrated) {
    return (
      <SafeArea>
        <AppTopBar title="Cliente" />
        <Screen>
          <Card style={{ alignItems: 'center', padding: 40 }}>
            <GearSpinner size={40} />
          </Card>
        </Screen>
      </SafeArea>
    );
  }

  if (!client) {
    return (
      <SafeArea>
        <AppTopBar title="Cliente" />
        <Screen>
          <EmptyState
            title="Cliente no encontrado"
            message="Este cliente ya no existe o fue eliminado."
            action={<PrimaryButton label="Volver" onPress={() => router.back()} />}
          />
        </Screen>
      </SafeArea>
    );
  }

  const openWhatsApp = (phone: string, name: string, msg?: string) => {
    const text = msg ?? `Hola ${name}, te escribimos desde el taller. ¿En qué podemos ayudarte?`;
    const url = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
    Linking.openURL(url).catch(() => showToast('No se pudo abrir WhatsApp', 'error'));
  };

  const callPhone = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => showToast('No se pudo abrir el marcador', 'error'));
  };

  const handleDeleteRepair = async (id: string) => {
    const ok = await confirm({
      title: 'Eliminar reparación',
      message: '¿Eliminar este registro de reparación?',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!ok) return;
    dispatch({ type: 'DELETE_REPAIR_ORDER', payload: id });
    showToast('Reparación eliminada', 'ok');
  };

  return (
    <SafeArea>
      <AppTopBar title={client.name} />
      <Screen>
        {/* ─── Cabecera del cliente ─────────────────────────────────────── */}
        <Card style={{ marginBottom: Spacing.lg }}>
          <Row style={{ gap: Spacing.md, alignItems: 'center' }}>
            {client.vehiclePhotoUri ? (
              <Image
                source={{ uri: client.vehiclePhotoUri }}
                style={{ width: 72, height: 72, borderRadius: 14, backgroundColor: Colors.surface2 }}
              />
            ) : (
              <View style={{
                width: 72, height: 72, borderRadius: 14,
                backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
                borderWidth: 1, borderColor: Colors.line,
              }}>
                <Text style={{ fontSize: 32 }}>👤</Text>
              </View>
            )}
            <Col style={{ flex: 1 }}>
              <Text style={[Typography.h3, { color: Colors.text }]}>{client.name}</Text>
              <Text style={[Typography.captionBold, { color: Colors.textMuted, marginTop: 2 }]}>
                {client.phone}
              </Text>
              {client.notes ? (
                <Text style={[Typography.caption, { color: Colors.textDim, marginTop: 2 }]}>
                  {client.notes}
                </Text>
              ) : null}
            </Col>
          </Row>

          {/* Interacción rápida */}
          <Row style={{ gap: Spacing.sm, marginTop: Spacing.md }}>
            <PrimaryButton
              label="WhatsApp"
              icon="💬"
              onPress={() => openWhatsApp(client.phone, client.name)}
              style={{ flex: 1, minHeight: 40, paddingVertical: Spacing.sm }}
            />
            <SecondaryButton
              label="Llamar"
              icon="📞"
              onPress={() => callPhone(client.phone)}
              style={{ flex: 1, minHeight: 40, paddingVertical: Spacing.sm }}
            />
            <GhostButton
              label="Editar"
              onPress={() => router.push(`/cliente?clientId=${client.id}`)}
            />
          </Row>
        </Card>

        {/* ─── Vehículos del cliente ────────────────────────────────────── */}
        <Card style={{ marginBottom: Spacing.lg }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
            <Text style={[Typography.h4, { color: Colors.text }]}>Vehículos</Text>
            <GhostButton
              label="＋ Agregar"
              onPress={() => router.push(`/vehiculo?clientId=${client.id}`)}
            />
          </Row>
          {client.vehicleIds.length === 0 ? (
            <Text style={[Typography.caption, { color: Colors.textDim }]}>
              Sin vehículos registrados. Toca &quot;Agregar&quot; para añadir uno.
            </Text>
          ) : (
            client.vehicleIds.map(vid => {
              const v = state.vehicles.find(x => x.id === vid);
              if (!v) return null;
              return (
                <View key={vid} style={{
                  paddingVertical: Spacing.sm,
                  borderTopWidth: 1, borderTopColor: Colors.line,
                }}>
                  <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Col style={{ flex: 1 }}>
                      <Text style={[Typography.bodyBold, { color: Colors.text }]}>
                        {v.brand} {v.model}
                      </Text>
                      <Text style={[Typography.caption, { color: Colors.textMuted, marginTop: 1 }]}>
                        {v.year} · {v.plate} · {formatKm(v.currentKm)} km
                      </Text>
                    </Col>
                    <GhostButton
                      label="Mantenimiento"
                      onPress={() => router.push(`/mantenimiento?vehicleId=${v.id}`)}
                    />
                  </Row>
                </View>
              );
            })
          )}
        </Card>

        {/* ─── Órdenes de reparación ────────────────────────────────────── */}
        <Card style={{ marginBottom: Spacing.lg }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm }}>
            <Text style={[Typography.h4, { color: Colors.text }]}>Reparaciones</Text>
            <GhostButton
              label="＋ Nueva"
              onPress={() => setShowRepairForm(true)}
            />
          </Row>

          {showRepairForm && (
            <RepairOrderForm
              client={client}
              onSaved={() => {
                setShowRepairForm(false);
                showToast('Reparación registrada', 'ok');
              }}
              onCancel={() => setShowRepairForm(false)}
            />
          )}

          {repairs.length === 0 && !showRepairForm ? (
            <Text style={[Typography.caption, { color: Colors.textDim }]}>
              Sin reparaciones registradas. Toca &quot;Nueva&quot; para agregar una.
            </Text>
          ) : (
            repairs
              .slice()
              .sort((a, b) => b.date - a.date)
              .map(r => (
                <RepairOrderCard
                  key={r.id}
                  order={r}
                  vehicle={state.vehicles.find(v => v.id === r.vehicleId)}
                  onSend={() =>
                    openWhatsApp(
                      client.phone,
                      client.name,
                      `Hola ${client.name}, resumen de tu servicio:\n\n` +
                      `🚗 Vehículo: ${state.vehicles.find(v => v.id === r.vehicleId)?.brand ?? ''} ${state.vehicles.find(v => v.id === r.vehicleId)?.model ?? ''}\n` +
                      `🔧 Reparación: ${r.description}\n` +
                      (r.partName ? `⚙️ Pieza: ${r.partName}\n` : '') +
                      `💰 Precio: S/ ${r.price.toFixed(2)}\n` +
                      (r.km ? `📏 Km: ${formatKm(r.km)}\n` : '') +
                      `\n¡Gracias por confiar en nosotros! 🤙`
                    )
                  }
                  onDelete={() => handleDeleteRepair(r.id)}
                />
              ))
          )}
        </Card>
      </Screen>
      {confirmDialog}
    </SafeArea>
  );
}

function RepairOrderCard({
  order,
  vehicle,
  onSend,
  onDelete,
}: {
  order: RepairOrder;
  vehicle: any;
  onSend: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={{
      paddingVertical: Spacing.sm,
      borderTopWidth: 1, borderTopColor: Colors.line,
    }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Col style={{ flex: 1 }}>
          <Text style={[Typography.bodyBold, { color: Colors.text }]}>{order.description}</Text>
          {order.partName ? (
            <Text style={[Typography.caption, { color: Colors.textMuted, marginTop: 2 }]}>
              Pieza: {order.partName}
            </Text>
          ) : null}
          <Text style={[Typography.captionBold, { color: Colors.accent, marginTop: 2 }]}>
            S/ {order.price.toFixed(2)} · {formatDate(order.date)}
            {order.km ? ` · ${formatKm(order.km)} km` : ''}
          </Text>
        </Col>
        <Row style={{ gap: Spacing.xs }}>
          <GhostButton label="💬" onPress={onSend} />
          <GhostButton label="Eliminar" onPress={onDelete} />
        </Row>
      </Row>
    </View>
  );
}

function RepairOrderForm({
  client,
  onSaved,
  onCancel,
}: {
  client: Client;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState({
    vehicleId: (client.vehicleIds[0] ?? '') as string,
    description: '',
    partName: '',
    price: '',
    km: '',
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const vehicles = client.vehicleIds
    .map(vid => state.vehicles.find(v => v.id === vid))
    .filter(Boolean) as any[];

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.description.trim()) errs.description = 'Descripción requerida';
    if (!form.price || parseFloat(form.price) <= 0) errs.price = 'Precio inválido';
    if (!form.vehicleId) errs.vehicleId = 'Selecciona un vehículo';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const now = Date.now();
    const order: RepairOrder = {
      id: generateId(),
      clientId: client.id,
      vehicleId: form.vehicleId,
      description: form.description.trim(),
      partName: form.partName.trim() || undefined,
      price: parseFloat(form.price),
      km: form.km ? parseInt(form.km) : undefined,
      date: now,
      notes: form.notes.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };
    dispatch({ type: 'UPSERT_REPAIR_ORDER', payload: order });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    onSaved();
  };

  return (
    <Card style={{ marginBottom: Spacing.md, backgroundColor: Colors.accentSoft, borderColor: Colors.accent }}>
      <Text style={[Typography.bodyBold, { color: Colors.accent, marginBottom: Spacing.sm }]}>
        Nueva reparación
      </Text>

      {vehicles.length > 1 && (
        <View style={{ marginBottom: Spacing.sm }}>
          <Text style={[Typography.captionBold, { color: Colors.textMuted, marginBottom: Spacing.xs }]}>
            VEHÍCULO
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm }}>
            {vehicles.map((v: any) => (
              <Text
                key={v.id}
                onPress={() => setForm({ ...form, vehicleId: v.id })}
                suppressHighlighting
                style={{
                  ...Typography.captionBold,
                  color: form.vehicleId === v.id ? Colors.accentText : Colors.accent,
                  backgroundColor: form.vehicleId === v.id ? Colors.accent : Colors.surface2,
                  borderWidth: 1,
                  borderColor: form.vehicleId === v.id ? Colors.accent : Colors.line,
                  borderRadius: 999,
                  paddingVertical: 6,
                  paddingHorizontal: 12,
                  overflow: 'hidden',
                }}
              >
                {v.brand} {v.model}
              </Text>
            ))}
          </View>
          {errors.vehicleId ? (
            <Text style={[Typography.caption, { color: Colors.danger, marginTop: 4 }]}>{errors.vehicleId}</Text>
          ) : null}
        </View>
      )}

      <Input
        label="¿Qué se reparó?"
        value={form.description}
        onChangeText={t => setForm({ ...form, description: t })}
        placeholder="Ej: Cambio de pastillas de freno delanteras"
        error={errors.description}
      />
      <Input
        label="Pieza reparada / repuesto de cambio"
        value={form.partName}
        onChangeText={t => setForm({ ...form, partName: t })}
        placeholder="Ej: Pastillas de freno Bosch BP123"
      />
      <Row style={{ gap: Spacing.md }}>
        <Col>
          <Input
            label="Precio S/"
            value={form.price}
            onChangeText={t => setForm({ ...form, price: t })}
            keyboardType="decimal-pad"
            placeholder="Ej: 180.00"
            error={errors.price}
          />
        </Col>
        <Col>
          <Input
            label="Km del vehículo"
            value={form.km}
            onChangeText={t => setForm({ ...form, km: t })}
            keyboardType="numeric"
            placeholder="Ej: 45000"
          />
        </Col>
      </Row>
      <Input
        label="Notas (opcional)"
        value={form.notes}
        onChangeText={t => setForm({ ...form, notes: t })}
        placeholder="Observaciones..."
      />

      <Row style={{ gap: Spacing.md, marginTop: Spacing.md }}>
        <PrimaryButton
          label="Registrar reparación"
          icon="✓"
          onPress={handleSubmit}
          style={{ flex: 1 }}
        />
        <SecondaryButton label="Cancelar" onPress={onCancel} style={{ flex: 1 }} />
      </Row>
    </Card>
  );
}
