/** Ruta /cliente — alta o edición de un cliente del taller */

import React, { useState } from 'react';
import { Text, View, Image } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import { useConfirm } from '../components/ConfirmDialog';
import { AppTopBar } from '../components/AppTopBar';
import {
  SafeArea,
  Screen,
  Card,
  PrimaryButton,
  SecondaryButton,
  Input,
  Row,
  Divider,
} from '../components/UI';
import { Colors, Spacing, Typography } from '../theme/colors';
import { generateId } from '../utils/helpers';
import { Client } from '../types';
import * as ImagePicker from 'expo-image-picker';

export default function ClienteFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ clientId?: string }>();
  const { state, dispatch, showToast } = useApp();
  const { confirm, confirmDialog } = useConfirm();

  const client = params.clientId
    ? state.clients.find(c => c.id === params.clientId) ?? null
    : null;
  const isEditing = !!client;

  const [form, setForm] = useState({
    name: client?.name ?? '',
    phone: client?.phone ?? '',
    notes: client?.notes ?? '',
    vehiclePhotoUri: client?.vehiclePhotoUri ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showToast('Permiso de galería denegado', 'error');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!res.canceled && res.assets.length > 0) {
      setForm(prev => ({ ...prev, vehiclePhotoUri: res.assets[0].uri }));
    }
  };

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.name.trim()) errs.name = 'Nombre requerido';
    if (!form.phone.trim()) errs.phone = 'Teléfono (WhatsApp) requerido';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const now = Date.now();
    const c: Client = {
      id: client?.id ?? generateId(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      notes: form.notes.trim() || undefined,
      vehiclePhotoUri: form.vehiclePhotoUri || undefined,
      vehicleIds: client?.vehicleIds ?? [],
      createdAt: client?.createdAt ?? now,
      updatedAt: now,
    };
    dispatch({ type: 'UPSERT_CLIENT', payload: c });
    showToast(isEditing ? 'Cliente actualizado' : 'Cliente agregado', 'ok');
    router.back();
  };

  const handleDelete = async () => {
    if (!client) return;
    const ok = await confirm({
      title: 'Eliminar cliente',
      message: `¿Eliminar a "${client.name}" y todos sus datos?`,
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!ok) return;
    dispatch({ type: 'DELETE_CLIENT', payload: client.id });
    showToast('Cliente eliminado', 'ok');
    router.back();
  };

  return (
    <SafeArea>
      <AppTopBar title={isEditing ? 'Editar cliente' : 'Nuevo cliente'} />
      <Screen>
        <Card>
          {/* Foto del vehículo */}
          <View style={{ marginBottom: Spacing.md, alignItems: 'center' }}>
            {form.vehiclePhotoUri ? (
              <Image
                source={{ uri: form.vehiclePhotoUri }}
                style={{ width: '100%', height: 180, borderRadius: 12, backgroundColor: Colors.surface2 }}
              />
            ) : (
              <View style={{
                width: '100%', height: 180, borderRadius: 12,
                backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
                borderWidth: 1, borderColor: Colors.line, borderStyle: 'dashed',
              }}>
                <Text style={{ fontSize: 40 }}>📸</Text>
                <Text style={[Typography.caption, { color: Colors.textDim, marginTop: Spacing.sm }]}>
                  Foto del vehículo (opcional)
                </Text>
              </View>
            )}
            <PrimaryButton
              label={form.vehiclePhotoUri ? 'Cambiar foto' : 'Agregar foto'}
              icon="📸"
              onPress={pickPhoto}
              style={{ marginTop: Spacing.sm }}
            />
          </View>

          <Divider />

          <Input
            label="Nombre del cliente"
            value={form.name}
            onChangeText={t => setForm({ ...form, name: t })}
            placeholder="Ej: Juan Pérez"
            error={errors.name}
          />
          <Input
            label="Teléfono (WhatsApp)"
            value={form.phone}
            onChangeText={t => setForm({ ...form, phone: t })}
            placeholder="Ej: 918 417 993"
            keyboardType="phone-pad"
            error={errors.phone}
          />
          <Input
            label="Notas del taller"
            value={form.notes}
            onChangeText={t => setForm({ ...form, notes: t })}
            placeholder="Ej: Cliente frecuente, paga en efectivo..."
            multiline
          />

          <Row style={{ gap: Spacing.md, marginTop: Spacing.lg }}>
            <PrimaryButton
              label={isEditing ? 'Guardar' : 'Agregar cliente'}
              icon="✓"
              onPress={handleSubmit}
              style={{ flex: 1 }}
            />
            <SecondaryButton label="Cancelar" onPress={() => router.back()} style={{ flex: 1 }} />
          </Row>

          {isEditing && (
            <SecondaryButton
              label="Eliminar cliente"
              onPress={handleDelete}
              style={{ marginTop: Spacing.md, borderColor: Colors.danger }}
            />
          )}
        </Card>
      </Screen>
      {confirmDialog}
    </SafeArea>
  );
}
