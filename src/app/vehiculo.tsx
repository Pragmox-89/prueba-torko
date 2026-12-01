/** Ruta /vehiculo — alta o edición de vehículo con datos online */

import React, { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '../context/AppContext';
import { VehicleForm } from '../components/VehicleForm';
import { AppTopBar } from '../components/AppTopBar';
import { SafeArea, Screen } from '../components/UI';

export default function VehicleFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ vehicleId?: string; clientId?: string }>();
  const { state, dispatch } = useApp();

  const vehicle = params.vehicleId
    ? state.vehicles.find(v => v.id === params.vehicleId) ?? null
    : null;
  const clientId = params.clientId;

  const [done, setDone] = useState(false);

  return (
    <SafeArea>
      <AppTopBar title={vehicle ? 'Editar vehículo' : 'Nuevo vehículo'} />
      <Screen>
        {!done && (
          <VehicleForm
            vehicle={vehicle}
            onSaved={(vehicleId) => {
              // Si se creó el vehículo para un cliente, vincularlo
              if (clientId && vehicleId && !vehicle) {
                const client = state.clients.find(c => c.id === clientId);
                if (client && !client.vehicleIds.includes(vehicleId)) {
                  dispatch({
                    type: 'UPSERT_CLIENT',
                    payload: { ...client, vehicleIds: [...client.vehicleIds, vehicleId], updatedAt: Date.now() },
                  });
                }
              }
              setDone(true);
              setTimeout(() => router.back(), 250);
            }}
            onCancel={() => router.back()}
          />
        )}
      </Screen>
    </SafeArea>
  );
}
