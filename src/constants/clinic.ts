export interface ClinicIdentity {
  readonly name: string;
  readonly shortName: string;
  readonly subtitle: string;
  readonly tagline: string;
  readonly address: string;
  readonly city: string;
  readonly region: string;
  readonly scheduleWeekdays: string;
  readonly scheduleSaturday: string;
  readonly phone: string;
  readonly email: string;
}

export const CLINIC_INFO: ClinicIdentity = {
  name: 'Centro Médico Snoopy',
  shortName: 'Snoopy Salud',
  subtitle: 'Atención ambulatoria y especialidades médicas',
  tagline: 'Cuidado cercano, puntualidad clínica y seguimiento personalizado.',
  address: 'Av. José Miguel Carrera 1745, Piso 2',
  city: 'Antofagasta',
  region: 'Región de Antofagasta, Chile',
  scheduleWeekdays: 'Lunes a Viernes · 08:30 a 19:00 hrs',
  scheduleSaturday: 'Sábados · 09:00 a 13:30 hrs',
  phone: '+56 55 248 9100',
  email: 'contacto@centromedicosnoopy.cl',
};
