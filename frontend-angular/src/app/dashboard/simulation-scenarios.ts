export interface SimulationScenarioGroup {
  name: string;
  fields: Array<'amount' | 'days'>;
  situations: string[];
}

export const SIMULATION_SCENARIO_GROUPS: SimulationScenarioGroup[] = [
  {
    name: 'Pagos y dinero',
    fields: ['amount', 'days'],
    situations: [
      'Retraso en el pago del alquiler.',
      'Falta total de pago del alquiler.',
      'Pago parcial del alquiler.',
      'Propietario no reconoce un pago realizado.',
      'Pago enviado a una cuenta equivocada.',
      'Monto pagado diferente al establecido.',
      'Cambio del monto del alquiler sin acuerdo.',
      'Desacuerdo sobre una penalidad por retraso.',
      'Inquilino considera injustificada una penalidad.',
      'Desacuerdo sobre quién debe pagar un servicio.',
      'Deuda de servicios públicos.',
      'Propietario reclama una deuda que el inquilino afirma haber pagado.',
      'Comprobante de pago perdido o no verificable.',
      'Pago realizado después de una notificación de incumplimiento.',
      'Desacuerdo sobre la fecha límite de pago.',
      'Propietario no devuelve la garantía.',
      'Propietario descuenta dinero de la garantía por daños.',
      'Inquilino considera injustificado el descuento.',
      'Desacuerdo sobre cuánto debe devolverse de la garantía.',
      'Deudas pendientes al finalizar el contrato.'
    ]
  },
  {
    name: 'Estado y daños del inmueble',
    fields: ['amount'],
    situations: [
      'Fuga de agua.',
      'Rotura de una tubería.',
      'Inodoro malogrado.',
      'Ducha malograda.',
      'Lavadero malogrado.',
      'Humedad en una pared.',
      'Aparición de moho.',
      'Filtración proveniente de otro departamento.',
      'Ventana rota.',
      'Puerta dañada.',
      'Cerradura dañada.',
      'Pérdida de llaves.',
      'Piso dañado.',
      'Pared dañada.',
      'Pintura deteriorada.',
      'Mueble incluido en el alquiler dañado.',
      'Electrodoméstico incluido en el alquiler malogrado.',
      'Falla eléctrica.',
      'Corte de electricidad provocado por un problema del inmueble.',
      'Falla en la instalación de gas.'
    ]
  },
  {
    name: 'Reparaciones y mantenimiento',
    fields: ['amount', 'days'],
    situations: [
      'Inquilino solicita una reparación y el propietario no responde.',
      'Propietario considera que una reparación no le corresponde.',
      'Inquilino considera que la reparación corresponde al propietario.',
      'Propietario considera que el inquilino causó el daño.',
      'Inquilino afirma que el daño ya existía antes de ocupar el inmueble.',
      'No existe evidencia del estado inicial del inmueble.',
      'Fotografías iniciales insuficientes para determinar el estado del inmueble.',
      'Reparación realizada de manera incompleta.',
      'Reparación que provoca un nuevo problema.',
      'Desacuerdo sobre quién debe contratar al técnico.',
      'Desacuerdo sobre el costo de una reparación.',
      'Técnico determina una causa diferente a la inicialmente planteada.',
      'Propietario demora demasiado en realizar una reparación.',
      'Inquilino realiza una reparación sin autorización.',
      'Inquilino modifica una instalación sin comunicarlo.',
      'Desacuerdo por el ingreso del propietario o técnico al inmueble.',
      'Reparación que requiere atención urgente.',
      'No se puede determinar quién debe asumir una reparación.',
      'Inquilino impide el acceso necesario para realizar una reparación.',
      'Propietario no puede coordinar oportunamente la reparación.'
    ]
  },
  {
    name: 'Uso del inmueble',
    fields: [],
    situations: [
      'Inquilino utiliza el inmueble para una actividad no contemplada.',
      'Inquilino realiza modificaciones sin autorización.',
      'Inquilino pinta el inmueble sin autorización.',
      'Instalación de elementos que modifican la propiedad.',
      'Habitación utilizada para un propósito diferente al acordado.',
      'Se supera el número de ocupantes acordado.',
      'Una persona adicional comienza a vivir en el inmueble.',
      'Subarrendamiento sin autorización.',
      'Otra persona utiliza el inmueble sin autorización.',
      'Actividad comercial realizada en un inmueble destinado a vivienda.'
    ]
  },
  {
    name: 'Convivencia',
    fields: [],
    situations: [
      'Quejas de vecinos por ruido.',
      'Reuniones que generan molestias.',
      'Conflicto entre inquilino y vecinos.',
      'Propietario recibe una queja sobre el comportamiento del inquilino.',
      'Inquilino considera injustificadas las quejas.',
      'Incumplimiento de reglas de convivencia del edificio.',
      'Conflicto por el uso de áreas comunes.',
      'Problema relacionado con el estacionamiento.',
      'Uso indebido de un espacio común.',
      'Diferente interpretación de las reglas de convivencia.'
    ]
  },
  {
    name: 'Mascotas',
    fields: ['amount'],
    situations: [
      'Inquilino introduce una mascota no contemplada en el acuerdo.',
      'Mascota causa daños al inmueble.',
      'Mascota genera molestias a los vecinos.',
      'Desacuerdo sobre quién debe pagar daños causados por una mascota.',
      'Propietario descubre una mascota que no había sido comunicada.'
    ]
  },
  {
    name: 'Contrato',
    fields: ['amount', 'days'],
    situations: [
      'Una parte quiere modificar una condición del contrato.',
      'Inquilino quiere terminar anticipadamente el contrato.',
      'Propietario quiere terminar anticipadamente el contrato.',
      'Una parte quiere renovar el contrato.',
      'Desacuerdo sobre las condiciones de renovación.',
      'Una parte no quiere renovar.',
      'Desacuerdo sobre la fecha exacta de finalización.',
      'Una parte interpreta una cláusula de manera diferente.',
      'Una condición importante quedó fuera del contrato.',
      'Una cláusula del contrato resulta ambigua.'
    ]
  },
  {
    name: 'Situaciones especiales',
    fields: ['amount', 'days'],
    situations: [
      'El inmueble queda temporalmente inhabitable.',
      'Inundación, incendio u otro evento grave afecta el inmueble.',
      'Una de las partes deja de responder las comunicaciones.',
      'Una parte afirma que la otra incumplió un compromiso.',
      'Desacuerdo sobre el estado final del inmueble y las obligaciones pendientes.'
    ]
  }
];
