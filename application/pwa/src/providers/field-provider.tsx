'use client';

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { detectField } from '@/features/fields/utils/field-detection';
import { translateFields } from '@/features/fields/utils/field-traslation';
import { useFields } from '@/features/fields/hooks/use-fields';

import { useGeolocation } from '@/features/geolocation/hooks/use-geolocation';

import type { GpsPosition } from '@/types/geolocation';

function useFieldState() {
  const fieldState = useFields();
  const { fields } = fieldState;
  const gps = useGeolocation();

  const [simulatedPosition, setSimulatedPosition] =
    useState<GpsPosition | null>(null);

  const [translationAnchor, setTranslationAnchor] =
    useState<GpsPosition | null>(null);

  const position = simulatedPosition ?? gps.position;

  const visibleFields = useMemo(
    () =>
      translationAnchor ? translateFields(fields, translationAnchor) : fields,
    [fields, translationAnchor],
  );

  const detection = useMemo(
    () => detectField(visibleFields, position),
    [visibleFields, position],
  );

  const detectedFieldId =
    detection.status === 'detected' ? detection.field.id : null;

  const applySimulation = (position: GpsPosition) => {
    setTranslationAnchor(null);
    setSimulatedPosition(position);
  };

  const disableSimulation = () => {
    setSimulatedPosition(null);
  };

  const toggleTranslation = () => {
    if (translationAnchor) {
      setTranslationAnchor(null);
      return;
    }

    if (!gps.position) {
      return;
    }

    setSimulatedPosition(null);
    setTranslationAnchor({ ...gps.position });
  };

  return {
    ...fieldState,
    gps,
    position,
    visibleFields,
    detection,
    detectedFieldId,
    simulatedPosition,
    translationAnchor,
    applySimulation,
    disableSimulation,
    toggleTranslation,
  };
}

type FieldContextValue = ReturnType<typeof useFieldState>;

const FieldContext = createContext<FieldContextValue | null>(null);

interface Props {
  children: ReactNode;
}

export const FieldProvider = ({ children }: Props) => {
  const value = useFieldState();

  return (
    <FieldContext.Provider value={value}>{children}</FieldContext.Provider>
  );
};

export const useFieldContext = (): FieldContextValue => {
  const context = useContext(FieldContext);

  if (!context) {
    throw new Error('useFieldContext must be used within FieldProvider.');
  }

  return context;
};
