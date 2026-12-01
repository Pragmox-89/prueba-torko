/** Clientes del taller — lista, alta y edición */

import React, { useMemo, useState } from 'react';
import { Text, View, Image, TextInput, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp, useClients, useHydrated } from '../../context/AppContext';
import { useConfirm } from '../../components/ConfirmDialog';
import { AppTopBar } from '../../components/AppTopBar';
import {
  SafeArea,
  Screen,
  Card,
  PrimaryButton,
  SecondaryButton,
  GhostButton,
  Row,
  Col,
  ConnectionBadge,
  EmptyState,
  GearSpinner,
} from '../../components/UI';
import { Colors, Spacing, Typography } from '../../theme/colors';
import { Client } from '../../types';

export default function ClientesScreen() {
  const router = useRouter();
  const { dispatch, connectivity, showToast } = useApp();
  const clients = useClients();
  const hydrated = useHydrated();
  const { confirm, confirmDialog } = useConfirm();
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.phone.includes(q) ||
      (c.notes ?? '').toLowerCase().includes(q)
    );
  }, [clients, search]);

  const handleDelete = async (id: string) => {
    const client = clients.find(c => c.id === id);
    const ok = await confirm({
      title: 'Eliminar cliente',
      message: client ? `¿Eliminar a "${client.name}" y todos sus datos?` : '¿Eliminar este cliente?',
      confirmLabel: 'Eliminar',
      destructive: true,
    });
    if (!ok) return;
    dispatch({ type: 'DELETE_CLIENT', payload: id });
    showToast('Cliente eliminado', 'ok');
  };

  const openWhatsApp = (phone: string, name: string) => {
    const msg = encodeURIComponent(`Hola ${name}, te escribimos desde el taller. ¿En qué podemos ayudarte?`);
    const url = `https://wa.me/${phone.replace(/\D/g, '')}?text=${msg}`;
    Linking.openURL(url).catch(() => showToast('No se pudo abrir WhatsApp', 'error'));
  };

  if (!hydrated) {
    return (
      <SafeArea>
        <AppTopBar title="Clientes" />
        <Screen>
          <Card style={{ alignItems: 'center', padding: 40 }}>
            <GearSpinner size={40} />
          </Card>
        </Screen>
      </SafeArea>
    );
  }

  return (
    <SafeArea>
      <AppTopBar
        title="Clientes"
        action={
          <Row style={{ gap: Spacing.sm }}>
            <ConnectionBadge online={connectivity.isInternetReachable} label={connectivity.label} />
          </Row>
        }
      />
      <Screen refreshing={refreshing} onRefresh={() => setRefreshing(false)}>
        {/* Búsqueda */}
        <View style={{ marginBottom: Spacing.md }}>
          <Text style={[Typography.captionBold, { color: Colors.textMuted, marginBottom: Spacing.xs }]}>
            BUSCAR CLIENTE
          </Text>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Nombre o teléfono..."
            placeholderTextColor={Colors.textDim}
            style={{
              backgroundColor: Colors.surface2,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: Colors.line,
              paddingHorizontal: Spacing.md,
              paddingVertical: Spacing.sm,
              color: Colors.text,
              fontSize: 15,
            }}
          />
        </View>

        {/* Lista */}
        {filtered.length === 0 ? (
          <EmptyState
            title={clients.length === 0 ? 'Sin clientes' : 'Sin resultados'}
            message={
              clients.length === 0
                ? 'Agrega tu primer cliente para empezar a gestionar su vehículo y su historial.'
                : 'No hay clientes que coincidan con la búsqueda.'
            }
            icon="👤"
            action={
              <PrimaryButton
                label="Agregar cliente"
                icon="＋"
                onPress={() => router.push('/cliente')}
              />
            }
          />
        ) : (
          filtered.map(client => (
            <ClientCard
              key={client.id}
              client={client}
              onOpen={() => router.push(`/cliente-detalle?clientId=${client.id}`)}
              onWhatsApp={() => openWhatsApp(client.phone, client.name)}
              onEdit={() => router.push(`/cliente?clientId=${client.id}`)}
              onDelete={() => handleDelete(client.id)}
            />
          ))
        )}

        {clients.length > 0 && (
          <PrimaryButton
            label="Agregar cliente"
            icon="＋"
            onPress={() => router.push('/cliente')}
            style={{ marginTop: Spacing.lg }}
          />
        )}
      </Screen>
      {confirmDialog}
    </SafeArea>
  );
}

function ClientCard({
  client,
  onOpen,
  onWhatsApp,
  onEdit,
  onDelete,
}: {
  client: Client;
  onOpen: () => void;
  onWhatsApp: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card style={{ marginBottom: Spacing.sm, padding: Spacing.md }}>
      <Row style={{ gap: Spacing.md, alignItems: 'center' }}>
        {client.vehiclePhotoUri ? (
          <Image
            source={{ uri: client.vehiclePhotoUri }}
            style={{ width: 56, height: 56, borderRadius: 12, backgroundColor: Colors.surface2 }}
          />
        ) : (
          <View style={{
            width: 56, height: 56, borderRadius: 12,
            backgroundColor: Colors.surface2, alignItems: 'center', justifyContent: 'center',
            borderWidth: 1, borderColor: Colors.line,
          }}>
            <Text style={{ fontSize: 24 }}>👤</Text>
          </View>
        )}
        <Col style={{ flex: 1 }}>
          <Text style={[Typography.bodyBold, { color: Colors.text }]}>{client.name}</Text>
          <Text style={[Typography.caption, { color: Colors.textMuted, marginTop: 2 }]}>
            {client.phone}
          </Text>
          {client.vehicleIds.length > 0 && (
            <Text style={[Typography.caption, { color: Colors.textDim, marginTop: 1 }]}>
              {client.vehicleIds.length} vehículo{client.vehicleIds.length === 1 ? '' : 's'}
            </Text>
          )}
        </Col>
        <GhostButton label="💬" onPress={onWhatsApp} />
      </Row>
      <Row style={{ gap: Spacing.sm, marginTop: Spacing.sm }}>
        <SecondaryButton label="Ver" onPress={onOpen} style={{ flex: 1, minHeight: 36, paddingVertical: Spacing.xs }} />
        <GhostButton label="Editar" onPress={onEdit} />
        <GhostButton label="Eliminar" onPress={onDelete} />
      </Row>
    </Card>
  );
}
