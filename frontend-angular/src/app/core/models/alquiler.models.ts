export interface UsuarioSesion {
  id?: number;
  nombre: string;
  apellido: string;
  dni?: string;
  correo: string;
  telefono?: string;
  rol?: string;
  roles?: string[];
}

export interface AuthResponse {
  mensaje: string;
  usuario: UsuarioSesion;
  token: string;
}

export interface RegistroPayload {
  nombre: string;
  apellido: string;
  dni: string;
  correo: string;
  telefono: string;
  password: string;
}

export interface OfertaDto {
  id?: number;
  propietarioId: string;
  propietarioCorreo?: string;
  propietarioNombre?: string;
  tipo: string;
  titulo: string;
  ubicacion: string;
  direccion?: string;
  descripcion: string;
  precio: number;
  garantia?: number;
  mantenimiento?: number;
  dormitorios: number;
  banos: number;
  area: number;
  telefono: string;
  foto?: string;
  fechaPublicacion?: string;
}

export interface SolicitudDto {
  id?: number;
  clientRequestId?: string;
  ofertaId: string;
  propietarioId: string;
  propietarioCorreo?: string;
  propietarioNombre?: string;
  solicitanteId: string;
  solicitanteNombre: string;
  solicitanteCorreo: string;
  solicitanteTelefono?: string;
  tituloOferta: string;
  precioPublicado: number;
  precioPropuesto: number;
  garantiaPropuesta?: number;
  fechaIngreso?: string;
  mensaje?: string;
  estado: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'CANCELADA';
  fechaSolicitud?: string;
}

export interface SimulacionDto {
  id?: number;
  solicitudId: string;
  propietarioId: string;
  inquilinoId: string;
  tituloOferta: string;
  montoGarantia: number;
  diasGracia: number;
  recargoDiario: number;
  limiteReparacion: number;
  diasAviso: number;
  penalidadSalida: number;
  plazoRespuesta: number;
  viaResolucion: string;
  estado?: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA';
  motivoRechazo?: string | null;
  fechaDefinida?: string;
  fechaRespuesta?: string | null;
}

export interface ContratoDto {
  id?: number;
  solicitudId: string;
  propietarioId: string;
  propietarioNombre?: string;
  inquilinoId: string;
  inquilinoNombre?: string;
  tituloOferta: string;
  rentaMensual: number;
  estado?: string;
  fechaAceptacion?: string | null;
  contenido?: string;
}
