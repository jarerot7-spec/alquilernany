import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_URL } from '../../api';
import { ContratoDto, OfertaDto, SimulacionDto, SolicitudDto } from '../models/alquiler.models';

@Injectable({ providedIn: 'root' })
export class AlquilerApiService {
  private readonly http = inject(HttpClient);

  listarOfertas(): Observable<OfertaDto[]> {
    return this.http.get<OfertaDto[]>(`${API_URL}/api/ofertas`);
  }

  listarUsuarios(): Observable<{ id: number; nombre: string; apellido: string; correo: string }[]> {
    return this.http.get<{ id: number; nombre: string; apellido: string; correo: string }[]>(
      `${API_URL}/api/usuarios`
    );
  }

  crearOferta(oferta: OfertaDto): Observable<OfertaDto> {
    return this.http.post<OfertaDto>(`${API_URL}/api/ofertas`, oferta);
  }

  eliminarOferta(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/api/ofertas/${id}`);
  }

  listarSolicitudes(): Observable<SolicitudDto[]> {
    return this.http.get<SolicitudDto[]>(`${API_URL}/api/solicitudes`);
  }

  crearSolicitud(solicitud: SolicitudDto): Observable<SolicitudDto> {
    return this.http.post<SolicitudDto>(`${API_URL}/api/solicitudes`, solicitud);
  }

  actualizarEstadoSolicitud(id: number | string, estado: string): Observable<SolicitudDto> {
    return this.http.patch<SolicitudDto>(`${API_URL}/api/solicitudes/${id}/estado`, { estado });
  }

  listarSimulaciones(): Observable<SimulacionDto[]> {
    return this.http.get<SimulacionDto[]>(`${API_URL}/api/simulaciones`);
  }

  guardarSimulacion(simulacion: SimulacionDto): Observable<SimulacionDto> {
    return this.http.post<SimulacionDto>(`${API_URL}/api/simulaciones`, simulacion);
  }

  responderSimulacion(
    solicitudId: string,
    estado: 'ACEPTADA' | 'RECHAZADA',
    motivoRechazo: string | null
  ): Observable<SimulacionDto> {
    return this.http.patch<SimulacionDto>(
      `${API_URL}/api/simulaciones/solicitud/${solicitudId}/respuesta`,
      { estado, motivoRechazo }
    );
  }

  listarContratos(): Observable<ContratoDto[]> {
    return this.http.get<ContratoDto[]>(`${API_URL}/api/contratos`);
  }

  guardarContrato(contrato: ContratoDto): Observable<ContratoDto> {
    return this.http.post<ContratoDto>(`${API_URL}/api/contratos`, contrato);
  }
}
