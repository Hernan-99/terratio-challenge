'use client';

import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import type { Field } from '@/types/field';
import type { Pest } from '@/types/monitoring-record';
import {
  monitoringSchema,
  MAX_OBSERVATION_LENGTH,
  type MonitoringInput,
} from '../schemas/monitoring-schema';

import { saveMonitoringRecord } from '../services/monitoring-storage.service';
import { syncMonitoringRecords } from '../services/monitoring-sync.service';

type FieldErrors = Partial<Record<keyof MonitoringInput, string>>;

export function useMonitoringForm(
  fields: Field[],
  detectedFieldId: number | null,
) {
  const [manualFieldId, setManualFieldId] = useState<number | null>(null);

  const [pest, setPest] = useState<Pest>('Chinche');
  const [count, setCount] = useState('');
  const [observation, setObservation] = useState('');

  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const savingRef = useRef(false);
  const preferredFieldId = manualFieldId ?? detectedFieldId;

  const fieldId = fields.some((field) => field.id === preferredFieldId)
    ? preferredFieldId
    : null;

  const observationExceeded = observation.length > MAX_OBSERVATION_LENGTH;
  const validation = monitoringSchema.safeParse({
    fieldId,
    pest,
    count: /^\d+$/.test(count) ? Number(count) : NaN,
    observation,
    photo,
  });

  const fieldErrors: FieldErrors = {};

  if (submitted && !validation.success) {
    for (const issue of validation.error.issues) {
      const field = issue.path[0] as keyof MonitoringInput;

      fieldErrors[field] ??= issue.message;
    }
  }

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const selectPhoto = (file: File) => {
    setError(null);
    setSuccess(null);
    setPhotoError(null);

    const result = monitoringSchema.shape.photo.safeParse(file);

    if (!result.success) {
      setPhotoError(result.error.issues[0]?.message ?? 'La foto no es valida');

      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const removePhoto = () => {
    setPhoto(null);
    setPhotoPreview(null);
    setPhotoError(null);
  };

  const clearPhotoError = () => {
    setPhotoError(null);
  };

  const handleSubmit = async (
    event: SubmitEvent<HTMLFormElement>,
  ): Promise<void> => {
    event.preventDefault();

    if (savingRef.current) {
      return;
    }

    setSubmitted(true);
    setError(null);
    setSuccess(null);

    if (!validation.success || photoError) {
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      await saveMonitoringRecord(validation.data);

      setCount('');
      setObservation('');
      removePhoto();
      setSubmitted(false);

      setSuccess('Monitoreo guardado en el dispositivo.');

      if (navigator.onLine) {
        void syncMonitoringRecords().catch(() => {
          // The record remains stored locally for a future retry.
        });
      }
    } catch {
      setError('No se pudo guardar el monitoreo. Intentá nuevamente.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return {
    fieldId,
    setManualFieldId,
    pest,
    setPest,
    count,
    setCount,
    observation,
    setObservation,
    observationExceeded,
    photo,
    photoPreview,
    photoError,
    selectPhoto,
    removePhoto,
    clearPhotoError,
    fieldErrors,
    saving,
    error,
    success,
    handleSubmit,
  };
}
