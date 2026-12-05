export type SpecialtyIconName =
  | 'medkit-outline'
  | 'happy-outline'
  | 'sparkles-outline'
  | 'bandage-outline'
  | 'heart-outline';

export type AvatarKey =
  | 'prof-medicina-1'
  | 'prof-medicina-2'
  | 'prof-pediatria-1'
  | 'prof-pediatria-2'
  | 'prof-dermatologia-1'
  | 'prof-dermatologia-2'
  | 'prof-traumatologia-1'
  | 'prof-traumatologia-2'
  | 'prof-cardiologia-1'
  | 'prof-cardiologia-2';

export type AppointmentStatus = 'confirmada' | 'cancelada' | 'completada';

export interface Specialty {
  id: string;
  name: string;
  shortDescription: string;
  icon: SpecialtyIconName;
}

export interface Professional {
  id: string;
  fullName: string;
  specialtyId: string;
  specialtyName: string;
  description: string;
  consultationFee: number;
  avatarKey: AvatarKey;
  availableDays: string[];
  availableSlots: string[];
}

export interface Appointment {
  id: string;
  professionalId: string;
  professionalName: string;
  specialtyId: string;
  specialtyName: string;
  patientName: string;
  patientRut: string;
  patientPhone: string;
  patientEmail: string;
  date: string;
  time: string;
  notes: string;
  consultationFee: number;
  status: AppointmentStatus;
  createdAt: string;
}

export interface BookingFormInput {
  professionalId: string;
  patientName: string;
  patientRut: string;
  patientPhone: string;
  patientEmail: string;
  date: string;
  time: string;
  notes: string;
}

export interface MedicalDatabase {
  specialties: Specialty[];
  professionals: Professional[];
  appointments: Appointment[];
}
