import { firstValueFrom } from 'rxjs';
import { AlquilerApiService } from '../core/services/alquiler-api.service';
import { AuthService } from '../core/services/auth.service';
import {
  ContratoDto,
  OfertaDto,
  SimulacionDto,
  SolicitudDto
} from '../core/models/alquiler.models';
import { SIMULATION_SCENARIO_GROUPS } from './simulation-scenarios';

interface CondicionesLocales {
  montoGarantia: number;
  diasGracia: number;
  recargoDiario: number;
  limiteReparacion: number;
  diasAviso: number;
  penalidadSalida: number;
  plazoRespuesta: number;
  viaResolucion: string;
}

interface ResultadoSimulacion {
  categoria?: string;
  situacion?: string;
  resultado: string;
  tipo?: string;
  simuladoPor: string;
  simuladoEn: string;
}

interface SimulacionLocal {
  solicitudId: string;
  propietarioId: string;
  inquilinoId: string;
  tituloOferta?: string;
  condiciones?: CondicionesLocales;
  estado?: 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA';
  motivoRechazo?: string | null;
  fechaRespuesta?: string | null;
  actualizadoEn?: string;
  costoReparacionSimulado?: number;
  resultados: Record<string, ResultadoSimulacion>;
}

interface SolicitudLocal extends SolicitudDto {
  inquilinoNombre?: string;
  motivoCancelacion?: string;
  fechaRespuesta?: string;
}

export interface DashboardContext {
  root: HTMLElement;
  auth: AuthService;
  api: AlquilerApiService;
}

export function mountDashboard({ root, auth, api }: DashboardContext): () => void {
  const controller = new AbortController();
  const { signal } = controller;

  const usuario = auth.usuarioActual();
  if (!usuario || !auth.obtenerToken()) {
    auth.manejarSesionExpirada();
    return () => controller.abort();
  }

  const q = <T extends HTMLElement>(selector: string): T =>
    root.querySelector<T>(selector) as T;

  const welcome = q<HTMLHeadingElement>('#welcome');
  welcome.textContent = `Bienvenido, ${usuario.nombre}`;

  const dashboardTabs = root.querySelectorAll<HTMLAnchorElement>('[data-dashboard-tab]');
  const dashboardViews = root.querySelectorAll<HTMLElement>('[data-dashboard-view]');

  function activateDashboardTab(tabName: string, scrollTarget = ''): void {
    dashboardViews.forEach((view) => {
      view.hidden = view.dataset['dashboardView'] !== tabName;
    });

    dashboardTabs.forEach((tab) => {
      const isCurrentTab = tab.dataset['dashboardTab'] === tabName && !tab.dataset['scrollTarget'];
      tab.classList.toggle('active', isCurrentTab);
      if (isCurrentTab) {
        tab.setAttribute('aria-current', 'page');
      } else {
        tab.removeAttribute('aria-current');
      }
    });

    const hash = scrollTarget || tabName;
    if (window.location.hash !== `#${hash}`) {
      history.replaceState(null, '', `/dashboard#${hash}`);
    }

    if (scrollTarget) {
      root.querySelector(`#${scrollTarget}`)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  dashboardTabs.forEach((tab) => {
    tab.addEventListener(
      'click',
      (event) => {
        event.preventDefault();
        activateDashboardTab(tab.dataset['dashboardTab'] || 'inicio', tab.dataset['scrollTarget'] || '');
      },
      { signal }
    );
  });

  const validTabs = ['inicio', 'contrato', 'ofertas', 'solicitudes', 'simulacion', 'escenarios', 'contratos'];
  const initialHash = window.location.hash.slice(1);
  const initialTab = validTabs.includes(initialHash) ? initialHash : 'inicio';
  activateDashboardTab(initialTab);

  const ownerId = String(usuario.id || usuario.correo).toLowerCase();
  const propertyForm = q<HTMLFormElement>('#propertyForm');
  const propertyMessage = q<HTMLElement>('#propertyMessage');
  const myRentalGrid = q<HTMLElement>('#myRentalGrid');
  const myOfferCount = q<HTMLElement>('#myOfferCount');
  const userOfferCount = q<HTMLElement>('#userOfferCount');
  const offersTabMyGrid = q<HTMLElement>('#offersTabMyGrid');
  const offersTabMyCount = q<HTMLElement>('#offersTabMyCount');
  const otherRentalGrid = q<HTMLElement>('#otherRentalGrid');
  const otherOfferCount = q<HTMLElement>('#otherOfferCount');
  const receivedRequestGrid = q<HTMLElement>('#receivedRequestGrid');
  const receivedRequestCount = q<HTMLElement>('#receivedRequestCount');
  const sentRequestGrid = q<HTMLElement>('#sentRequestGrid');
  const sentRequestCount = q<HTMLElement>('#sentRequestCount');
  const requestCount = q<HTMLElement>('#requestCount');
  const simulationCount = q<HTMLElement>('#simulationCount');
  const activeContractCount = q<HTMLElement>('#activeContractCount');
  const simulationGate = q<HTMLElement>('#simulationGate');
  const simulationWorkspace = q<HTMLElement>('#simulationWorkspace');
  const simulationAgreementSelect = q<HTMLSelectElement>('#acceptedAgreementSelect');
  const scenarioGate = q<HTMLElement>('#scenarioGate');
  const scenarioWorkspace = q<HTMLElement>('#scenarioWorkspace');
  const scenarioAgreementSelect = q<HTMLSelectElement>('#scenarioAgreementSelect');
  const scenarioAgreementSummary = q<HTMLElement>('#scenarioAgreementSummary');
  const scenarioConditionsSummary = q<HTMLElement>('#scenarioConditionsSummary');
  const scenarioConditionsDetails = q<HTMLElement>('#scenarioConditionsDetails');
  const scenarioConditionsPrompt = q<HTMLElement>('#scenarioConditionsPrompt');
  const scenarioWaiting = q<HTMLElement>('#scenarioWaiting');
  const simulationAgreementSummary = q<HTMLElement>('#simulationAgreementSummary');
  const simulationConditionsForm = q<HTMLFormElement>('#simulationConditionsForm');
  const simulationConditionsMessage = q<HTMLElement>('#simulationConditionsMessage');
  const simulationConditionsSummary = q<HTMLElement>('#simulationConditionsSummary');
  const simulationConditionsDetails = q<HTMLElement>('#simulationConditionsDetails');
  const simulationWaiting = q<HTMLElement>('#simulationWaiting');
  const simulationCases = q<HTMLElement>('#simulationCases');
  const simulationQuickCases = q<HTMLElement>('#simulationQuickCases');
  const simulationCategory = q<HTMLSelectElement>('#simulationCategory');
  const simulationScenario = q<HTMLSelectElement>('#simulationScenario');
  const simulationAmountField = q<HTMLElement>('#simulationAmountField');
  const simulationAmountLabel = q<HTMLElement>('#simulationAmountLabel');
  const simulationDaysField = q<HTMLElement>('#simulationDaysField');
  const simulationDaysLabel = q<HTMLElement>('#simulationDaysLabel');
  const simulationScenarioForm = q<HTMLFormElement>('#simulationScenarioForm');
  const simulationScenarioResult = q<HTMLElement>('#simulationScenarioResult');
  const simulationOwnerStatus = q<HTMLElement>('#simulationOwnerStatus');
  const simulationOwnerStatusBadge = q<HTMLElement>('#simulationOwnerStatusBadge');
  const simulationOwnerStatusText = q<HTMLElement>('#simulationOwnerStatusText');
  const simulationResponsePanel = q<HTMLElement>('#simulationResponsePanel');
  const simulationResponseStatus = q<HTMLElement>('#simulationResponseStatus');
  const simulationResponseBadge = q<HTMLElement>('#simulationResponseBadge');
  const simulationResponseText = q<HTMLElement>('#simulationResponseText');
  const simulationRejectReason = q<HTMLTextAreaElement>('#simulationRejectReason');
  const simulationRejectButton = q<HTMLButtonElement>('#simulationRejectButton');
  const simulationAcceptButton = q<HTMLButtonElement>('#simulationAcceptButton');
  const simulationResponseMessage = q<HTMLElement>('#simulationResponseMessage');
  const contractsGate = q<HTMLElement>('#contractsGate');
  const contractsWorkspace = q<HTMLElement>('#contractsWorkspace');
  const contractAgreementSelect = q<HTMLSelectElement>('#contractAgreementSelect');
  const contractAgreementSummary = q<HTMLElement>('#contractAgreementSummary');
  const contractDocument = q<HTMLElement>('#contractDocument');
  const printContractTabButton = q<HTMLButtonElement>('#printContractTabButton');
  const downloadContractTabButton = q<HTMLButtonElement>('#downloadContractTabButton');
  const acceptedContractPanel = q<HTMLElement>('#acceptedContractPanel');
  const acceptedContractDocument = q<HTMLElement>('#acceptedContractDocument');
  const printContractButton = q<HTMLButtonElement>('#printContractButton');
  const acceptanceDialog = q<HTMLDialogElement>('#acceptanceDialog');
  const acceptanceRequestForm = q<HTMLFormElement>('#acceptanceRequestForm');
  const requestFormMessage = q<HTMLElement>('#requestFormMessage');
  const contactPhone = q<HTMLInputElement>('#contactPhone');

  let selectedOffer: OfertaDto | null = null;
  let selectedSimulationAgreementId = '';
  let selectedContractAgreementId = '';

  if (contactPhone && usuario.telefono) {
    contactPhone.value = usuario.telefono;
  }

  renderUserOffers();
  renderOtherOffers();
  renderReceivedRequests();
  renderSentRequests();
  renderSimulationTab();
  void syncOffersFromBackend();
  void syncRequestsFromBackend();
  void syncUserNamesFromBackend();
  void syncSimulationsFromBackend();
  void syncContractsFromBackend();

  q<HTMLButtonElement>('#closeRequestDialog').addEventListener('click', closeRequestDialog, { signal });
  q<HTMLButtonElement>('#cancelRequestDialog').addEventListener('click', closeRequestDialog, { signal });
  simulationAgreementSelect.addEventListener(
    'change',
    (e) => syncAcceptedAgreement((e.target as HTMLSelectElement).value),
    { signal }
  );
  scenarioAgreementSelect.addEventListener(
    'change',
    (e) => syncAcceptedAgreement((e.target as HTMLSelectElement).value),
    { signal }
  );
  contractAgreementSelect.addEventListener(
    'change',
    (e) => syncContractAgreement((e.target as HTMLSelectElement).value),
    { signal }
  );
  simulationCategory.addEventListener('change', populateSimulationScenarios, { signal });
  simulationScenario.addEventListener('change', updateSimulationInputs, { signal });

  simulationConditionsForm.addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();
      const agreement = getSelectedAcceptedAgreement();
      if (!agreement || !isReceivedRequest(agreement)) return;

      const formData = new FormData(simulationConditionsForm);
      const simulations = readSimulations();
      const simulation: SimulacionLocal = getSimulationRecord(simulations, String(agreement.id)) || {
        solicitudId: String(agreement.id),
        propietarioId: agreement.propietarioId,
        inquilinoId: agreement.solicitanteId,
        resultados: {}
      };

      simulation.propietarioId = agreement.propietarioId;
      simulation.inquilinoId = agreement.solicitanteId;
      simulation.tituloOferta = agreement.tituloOferta;
      simulation.condiciones = {
        montoGarantia: Number(formData.get('montoGarantia')),
        diasGracia: Number(formData.get('diasGracia')),
        recargoDiario: Number(formData.get('recargoDiario')),
        limiteReparacion: Number(formData.get('limiteReparacion')),
        diasAviso: Number(formData.get('diasAviso')),
        penalidadSalida: Number(formData.get('penalidadSalida')),
        plazoRespuesta: Number(formData.get('plazoRespuesta')),
        viaResolucion: String(formData.get('viaResolucion') || 'dialogo')
      };
      simulation.resultados = {};
      simulation.estado = 'PENDIENTE';
      simulation.motivoRechazo = null;
      simulation.fechaRespuesta = null;
      simulation.actualizadoEn = new Date().toISOString();
      saveSimulation(simulations, simulation);

      await pushSimulationToBackend(simulation);

      simulationConditionsMessage.textContent =
        'Condiciones guardadas. Ya pueden simular los escenarios.';
      simulationConditionsMessage.className = 'property-message success';
      renderSelectedSimulation();
    },
    { signal }
  );

  simulationScenarioForm.addEventListener(
    'submit',
    (event) => {
      event.preventDefault();
      simulateScenario();
    },
    { signal }
  );

  root.querySelectorAll<HTMLFormElement>('.simulation-case-form').forEach((form) => {
    form.addEventListener(
      'submit',
      (event) => {
        event.preventDefault();
        simulateQuickScenario(form);
      },
      { signal }
    );
  });

  simulationRejectButton.addEventListener(
    'click',
    async () => {
      const agreement = getSelectedAcceptedAgreement();
      if (!agreement || isReceivedRequest(agreement)) return;

      const simulations = readSimulations();
      const simulation = getSimulationRecord(simulations, String(agreement.id));
      if (!simulation?.condiciones) return;

      const motivo = simulationRejectReason.value.trim();
      simulation.estado = 'RECHAZADA';
      simulation.motivoRechazo = motivo || 'El inquilino rechazó las condiciones.';
      simulation.fechaRespuesta = new Date().toISOString();
      saveSimulation(simulations, simulation);

      try {
        await firstValueFrom(
          api.responderSimulacion(simulation.solicitudId, 'RECHAZADA', simulation.motivoRechazo)
        );
      } catch (e) {
        console.warn('No se pudo registrar el rechazo en el backend:', e);
      }

      simulationResponseMessage.textContent =
        'Rechazaste las condiciones. Se lo comunicamos al propietario.';
      simulationResponseMessage.className = 'property-message error';
      renderSelectedSimulation();
    },
    { signal }
  );

  simulationAcceptButton.addEventListener(
    'click',
    async () => {
      const agreement = getSelectedAcceptedAgreement();
      if (!agreement || isReceivedRequest(agreement)) return;

      const simulations = readSimulations();
      const simulation = getSimulationRecord(simulations, String(agreement.id));
      if (!simulation?.condiciones) return;

      simulation.estado = 'ACEPTADA';
      simulation.motivoRechazo = null;
      simulation.fechaRespuesta = new Date().toISOString();
      saveSimulation(simulations, simulation);

      try {
        await firstValueFrom(api.responderSimulacion(simulation.solicitudId, 'ACEPTADA', null));
      } catch (e) {
        console.warn('No se pudo registrar la aceptación en el backend:', e);
      }

      saveGeneratedContract(agreement, simulation);
      const savedContract = await pushGeneratedContractToBackend(agreement, simulation);
      if (savedContract) {
        agreement.propietarioNombre =
          savedContract.propietarioNombre || agreement.propietarioNombre || '';
        agreement.inquilinoNombre =
          savedContract.inquilinoNombre || agreement.solicitanteNombre || '';
        saveGeneratedContract(agreement, simulation);
        await syncContractsFromBackend();
      }
      simulationResponseMessage.textContent =
        'Aceptaste todas las condiciones. El contrato final quedó generado.';
      simulationResponseMessage.className = 'property-message success';
      renderSelectedSimulation();
      renderContractsTab();
    },
    { signal }
  );

  function printElement(el: HTMLElement | null, title: string): void {
    if (!el || !el.innerText.trim()) return;
    const win = window.open('', '_blank');
    if (!win) return;
    win.document.write(
      `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title>` +
        `<style>body{font-family:Arial,sans-serif;margin:32px;line-height:1.6;color:#111}` +
        `button{display:none}</style></head><body>${el.innerHTML}</body></html>`
    );
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 300);
  }

  printContractButton?.addEventListener(
    'click',
    () => printElement(q<HTMLElement>('#acceptedContractPanel'), 'Contrato de alquiler'),
    { signal }
  );
  printContractTabButton?.addEventListener(
    'click',
    () => printElement(contractDocument, 'Contrato de alquiler'),
    { signal }
  );
  downloadContractTabButton?.addEventListener(
    'click',
    () => {
      const text = contractDocument.innerText.trim();
      if (!text) return;
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `contrato-alquiler-${selectedContractAgreementId || 'nanysmart'}.txt`;
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    },
    { signal }
  );

  function isMyOffer(offer: OfertaDto | null | undefined): boolean {
    if (!offer || !usuario) return false;
    const offerOwner = String(offer.propietarioId || '').trim().toLowerCase();
    const offerCorreo = String(offer.propietarioCorreo || '').trim().toLowerCase();
    const currentOwner = String(ownerId || '').trim().toLowerCase();
    const currentCorreo = String(usuario.correo || '').trim().toLowerCase();
    const currentId = String(usuario.id || '').trim().toLowerCase();

    return (
      (offerOwner !== '' &&
        (offerOwner === currentOwner || offerOwner === currentId || offerOwner === currentCorreo)) ||
      (offerCorreo !== '' && (offerCorreo === currentCorreo || offerCorreo === currentOwner))
    );
  }

  function isReceivedRequest(request: SolicitudLocal | null | undefined): boolean {
    if (!request || !usuario) return false;
    const reqOwner = String(request.propietarioId || '').trim().toLowerCase();
    const reqCorreo = String(request.propietarioCorreo || '').trim().toLowerCase();
    const currentOwner = String(ownerId || '').trim().toLowerCase();
    const currentCorreo = String(usuario.correo || '').trim().toLowerCase();
    const currentId = String(usuario.id || '').trim().toLowerCase();

    return (
      (reqOwner !== '' &&
        (reqOwner === currentOwner || reqOwner === currentId || reqOwner === currentCorreo)) ||
      (reqCorreo !== '' && (reqCorreo === currentCorreo || reqCorreo === currentOwner))
    );
  }

  function isSentRequest(request: SolicitudLocal | null | undefined): boolean {
    if (!request || !usuario) return false;
    const reqApplicant = String(request.solicitanteId || '').trim().toLowerCase();
    const reqCorreo = String(request.solicitanteCorreo || '').trim().toLowerCase();
    const currentOwner = String(ownerId || '').trim().toLowerCase();
    const currentCorreo = String(usuario.correo || '').trim().toLowerCase();
    const currentId = String(usuario.id || '').trim().toLowerCase();

    return (
      (reqApplicant !== '' &&
        (reqApplicant === currentOwner ||
          reqApplicant === currentId ||
          reqApplicant === currentCorreo)) ||
      (reqCorreo !== '' && (reqCorreo === currentCorreo || reqCorreo === currentOwner))
    );
  }

  acceptanceRequestForm.addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();
      if (!selectedOffer || !usuario) return;

      if (getAcceptedRequestFor(ownerId)) {
        requestFormMessage.textContent =
          'Ya tienes una solicitud aceptada y no puedes enviar otra.';
        requestFormMessage.className = 'property-message error';
        return;
      }

      const existingRequest = getApplicantRequest(selectedOffer);
      if (existingRequest && existingRequest.estado !== 'RECHAZADA') {
        requestFormMessage.textContent = 'Ya tienes una solicitud para esta vivienda.';
        requestFormMessage.className = 'property-message error';
        return;
      }

      const formData = new FormData(acceptanceRequestForm);
      const nombreSolicitante = [usuario.nombre, usuario.apellido]
        .filter(Boolean)
        .join(' ')
        .trim();
      const request: SolicitudLocal = {
        id: Date.now(),
        clientRequestId: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ofertaId: String(selectedOffer.id),
        propietarioId: String(selectedOffer.propietarioId || ''),
        propietarioCorreo: String(selectedOffer.propietarioCorreo || ''),
        propietarioNombre: String(selectedOffer.propietarioNombre || '').trim(),
        solicitanteId: String(usuario.id || ownerId),
        solicitanteNombre: nombreSolicitante || 'Usuario',
        solicitanteCorreo: String(usuario.correo || '').trim().toLowerCase(),
        solicitanteTelefono: usuario.telefono || '',
        tituloOferta: selectedOffer.titulo,
        precioPublicado: Number(selectedOffer.precio),
        precioPropuesto: Number(formData.get('precioPropuesto')),
        garantiaPropuesta: Number(formData.get('garantiaPropuesta')) || 0,
        fechaIngreso: String(formData.get('fechaIngreso') || ''),
        mensaje: String(formData.get('mensaje') || '').trim(),
        estado: 'PENDIENTE',
        fechaSolicitud: new Date().toISOString()
      };

      try {
        const saved = await firstValueFrom(api.crearSolicitud(request));
        if (saved?.id) {
          request.id = saved.id;
        }
      } catch (e) {
        console.warn('No se pudo conectar con el backend de solicitudes, guardando localmente:', e);
      }

      try {
        const requests = readRequests();
        requests.push(request);
        saveRequestsLocal(requests);
        requestFormMessage.textContent =
          'Solicitud enviada exitosamente. El propietario podrá revisarla.';
        requestFormMessage.className = 'property-message success';
        const submitBtn = acceptanceRequestForm.querySelector<HTMLButtonElement>('[type=submit]');
        if (submitBtn) submitBtn.disabled = true;
        renderOtherOffers();
        renderReceivedRequests();
        renderSentRequests();
      } catch {
        requestFormMessage.textContent = 'No se pudo guardar la solicitud.';
        requestFormMessage.className = 'property-message error';
      }
    },
    { signal }
  );

  propertyForm.addEventListener(
    'submit',
    async (event) => {
      event.preventDefault();
      if (!usuario) return;
      propertyMessage.textContent = '';
      propertyMessage.className = 'property-message';

      const photoInput = q<HTMLInputElement>('#propertyPhoto');
      const photoFile = photoInput.files?.[0];

      try {
        const photo = photoFile ? await resizePhoto(photoFile) : '';
        const formData = new FormData(propertyForm);
        const offer: OfertaDto = {
          id: Date.now(),
          propietarioId: String(usuario.id || ownerId),
          propietarioCorreo: String(usuario.correo || '').trim().toLowerCase(),
          propietarioNombre: [usuario.nombre, usuario.apellido].filter(Boolean).join(' ').trim(),
          tipo: String(formData.get('tipo') || ''),
          titulo: String(formData.get('titulo') || '').trim(),
          ubicacion: String(formData.get('ubicacion') || '').trim(),
          direccion: String(formData.get('direccion') || '').trim(),
          descripcion: String(formData.get('descripcion') || '').trim(),
          precio: Number(formData.get('precio')),
          garantia: Number(formData.get('garantia')) || 0,
          mantenimiento: Number(formData.get('mantenimiento')) || 0,
          dormitorios: Number(formData.get('dormitorios')),
          banos: Number(formData.get('banos')),
          area: Number(formData.get('area')),
          telefono: String(formData.get('telefono') || '').trim(),
          foto: photo,
          fechaPublicacion: new Date().toISOString()
        };

        try {
          const savedOffer = await firstValueFrom(api.crearOferta(offer));
          if (savedOffer?.id) {
            offer.id = savedOffer.id;
          }
        } catch (err) {
          console.warn('No se pudo conectar con el backend de ofertas, guardando localmente:', err);
        }

        const offers = readOffers();
        offers.push(offer);
        saveOffersLocal(offers);

        propertyForm.reset();
        if (contactPhone && usuario.telefono) {
          contactPhone.value = usuario.telefono;
        }
        propertyMessage.textContent = 'Tu oferta quedó guardada exitosamente.';
        propertyMessage.classList.add('success');
        renderUserOffers();
        renderOtherOffers();
      } catch (error: unknown) {
        propertyMessage.textContent =
          error instanceof Error ? error.message : 'No se pudo guardar la oferta.';
        propertyMessage.classList.add('error');
      }
    },
    { signal }
  );

  async function deleteUserOffer(offer: OfertaDto): Promise<void> {
    if (!offer.id) return;
    try {
      await firstValueFrom(api.eliminarOferta(offer.id));
    } catch (e) {
      console.warn('No se pudo eliminar la oferta en el backend:', e);
    }
    const remaining = readOffers().filter((item) => String(item.id) !== String(offer.id));
    saveOffersLocal(remaining);
    renderUserOffers();
    renderOtherOffers();
  }

  const userNames = new Map<string, string>();

  async function syncUserNamesFromBackend(): Promise<void> {
    try {
      const users = await firstValueFrom(api.listarUsuarios());
      users.forEach((u) => {
        const full = [u.nombre, u.apellido].filter(Boolean).join(' ').trim();
        userNames.set(String(u.id), full);
        userNames.set(String(u.correo || '').toLowerCase(), full);
      });
      renderContractsTab();
    } catch {
      // si falla, se usa el texto de respaldo
    }
  }

  function ownerNameOf(agreement: SolicitudLocal, offer?: OfertaDto): string {
    return (
      String(offer?.propietarioNombre || agreement.propietarioNombre || '').trim() ||
      userNames.get(String(agreement.propietarioId)) ||
      userNames.get(String(agreement.propietarioCorreo || '').toLowerCase()) ||
      ''
    );
  }

  async function syncOffersFromBackend(): Promise<void> {
    try {
      const dbOffers = await firstValueFrom(api.listarOfertas());
      if (Array.isArray(dbOffers)) {
        saveOffersLocal(dbOffers);
        renderUserOffers();
        renderOtherOffers();
      }
    } catch {
      // Continuar con caché local si el backend no está disponible
    }
  }

  async function syncRequestsFromBackend(): Promise<void> {
    try {
      const dbRequests = await firstValueFrom(api.listarSolicitudes());
      if (Array.isArray(dbRequests)) {
        saveRequestsLocal(dbRequests);
        renderReceivedRequests();
        renderSentRequests();
        renderOtherOffers();
        renderSimulationTab();
      }
    } catch {
      // Continuar con caché local si el backend no está disponible
    }
  }

  function saveOffersLocal(offers: OfertaDto[]): void {
    const raw = JSON.stringify(offers);
    localStorage.setItem('nanysmart_ofertas', raw);
    localStorage.setItem('alquismart_ofertas', raw);
  }

  function saveRequestsLocal(requests: SolicitudLocal[]): void {
    const raw = JSON.stringify(requests);
    localStorage.setItem('nanysmart_solicitudes', raw);
    localStorage.setItem('alquismart_solicitudes', raw);
  }

  function readOffers(): OfertaDto[] {
    try {
      const offers = JSON.parse(
        localStorage.getItem('nanysmart_ofertas') ||
          localStorage.getItem('alquismart_ofertas') ||
          '[]'
      );
      return Array.isArray(offers) ? offers : [];
    } catch {
      return [];
    }
  }

  function renderUserOffers(): void {
    const userOffers = readOffers().filter((offer) => isMyOffer(offer));
    myRentalGrid.replaceChildren();
    offersTabMyGrid.replaceChildren();
    const label = `${userOffers.length} ${userOffers.length === 1 ? 'publicación' : 'publicaciones'}`;
    myOfferCount.textContent = label;
    offersTabMyCount.textContent = label;
    userOfferCount.textContent = String(userOffers.length);

    if (userOffers.length === 0) {
      const emptyState = document.createElement('p');
      emptyState.className = 'empty-offers';
      emptyState.textContent = 'Todavía no publicaste una vivienda.';
      myRentalGrid.append(emptyState);
      offersTabMyGrid.append(emptyState.cloneNode(true));
      return;
    }

    userOffers.forEach((offer) => {
      myRentalGrid.append(createOfferCard(offer));
      offersTabMyGrid.append(createOfferCard(offer));
    });
  }

  function renderOtherOffers(): void {
    const offers = readOffers().filter((offer) => !isMyOffer(offer));
    otherRentalGrid.replaceChildren();
    otherOfferCount.textContent = `${offers.length} ${offers.length === 1 ? 'publicación' : 'publicaciones'}`;

    if (offers.length === 0) {
      const emptyState = document.createElement('p');
      emptyState.className = 'empty-offers';
      emptyState.textContent = 'Las ofertas de otras cuentas aparecerán aquí.';
      otherRentalGrid.append(emptyState);
      return;
    }

    offers
      .slice()
      .sort(
        (first, second) =>
          new Date(second.fechaPublicacion || 0).getTime() -
          new Date(first.fechaPublicacion || 0).getTime()
      )
      .forEach((offer) => otherRentalGrid.append(createOfferCard(offer)));
  }

  function readRequests(): SolicitudLocal[] {
    try {
      const requests = JSON.parse(
        localStorage.getItem('nanysmart_solicitudes') ||
          localStorage.getItem('alquismart_solicitudes') ||
          '[]'
      );
      return Array.isArray(requests) ? requests : [];
    } catch {
      return [];
    }
  }

  function getApplicantRequest(offer: OfertaDto): SolicitudLocal | null {
    return (
      readRequests()
        .filter((req) => String(req.ofertaId) === String(offer.id) && isSentRequest(req))
        .sort(
          (first, second) =>
            new Date(second.fechaSolicitud || 0).getTime() -
            new Date(first.fechaSolicitud || 0).getTime()
        )[0] || null
    );
  }

  function getAcceptedRequestFor(applicantId: string): SolicitudLocal | null {
    const target = String(applicantId || '').trim().toLowerCase();
    return (
      readRequests().find((request) => {
        const reqApp = String(request.solicitanteId || '').trim().toLowerCase();
        const reqCorreo = String(request.solicitanteCorreo || '').trim().toLowerCase();
        return (reqApp === target || reqCorreo === target) && request.estado === 'ACEPTADA';
      }) || null
    );
  }

  function getRequestStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      PENDIENTE: 'Pendiente',
      ACEPTADA: 'Aceptada',
      RECHAZADA: 'Rechazada',
      CANCELADA: 'Cancelada: se aceptó otra vivienda'
    };
    return labels[status] || status;
  }

  function openAcceptanceDialog(offer: OfertaDto): void {
    if (getAcceptedRequestFor(ownerId)) return;

    selectedOffer = offer;
    acceptanceRequestForm.reset();
    const submitBtn = acceptanceRequestForm.querySelector<HTMLButtonElement>('[type=submit]');
    if (submitBtn) submitBtn.disabled = false;
    requestFormMessage.textContent = '';
    requestFormMessage.className = 'property-message';
    q<HTMLElement>('#requestOfferSummary').textContent =
      `${offer.titulo} · precio publicado: ${formatPrice(offer.precio)} / mes`;
    q<HTMLInputElement>('#proposedPrice').value = String(offer.precio);
    q<HTMLInputElement>('#proposedDeposit').value = String(offer.garantia || 0);
    acceptanceDialog.showModal();
  }

  function closeRequestDialog(): void {
    if (acceptanceDialog.open) acceptanceDialog.close();
    selectedOffer = null;
  }

  function renderReceivedRequests(): void {
    const requests = readRequests()
      .filter((req) => isReceivedRequest(req))
      .sort(
        (first, second) =>
          new Date(second.fechaSolicitud || 0).getTime() -
          new Date(first.fechaSolicitud || 0).getTime()
      );

    receivedRequestGrid.replaceChildren();
    receivedRequestCount.textContent = `${requests.length} ${requests.length === 1 ? 'solicitud' : 'solicitudes'}`;
    updateRequestCount();

    if (requests.length === 0) {
      const emptyState = document.createElement('p');
      emptyState.className = 'empty-offers';
      emptyState.textContent = 'Cuando alguien solicite una vivienda tuya, aparecerá aquí.';
      receivedRequestGrid.append(emptyState);
      return;
    }

    requests.forEach((request) => {
      const card = document.createElement('article');
      card.className = 'request-card';

      const heading = document.createElement('div');
      heading.className = 'request-card-heading';
      const title = document.createElement('h4');
      title.textContent = request.tituloOferta;
      const status = document.createElement('span');
      status.className = `request-status ${request.estado.toLowerCase()}`;
      status.textContent = getRequestStatusLabel(request.estado);
      heading.append(title, status);

      const applicant = document.createElement('p');
      applicant.className = 'request-applicant';
      applicant.textContent = `${request.solicitanteNombre} · ${request.solicitanteCorreo}${request.solicitanteTelefono ? ` · ${request.solicitanteTelefono}` : ''}`;

      const price = document.createElement('p');
      price.className = 'request-terms';
      price.textContent = `Precio propuesto: ${formatPrice(request.precioPropuesto)} / mes (publicado: ${formatPrice(request.precioPublicado)} / mes)`;

      const terms = document.createElement('p');
      terms.className = 'request-terms';
      const details = [`Garantía propuesta: ${formatPrice(request.garantiaPropuesta || 0)}`];
      if (request.fechaIngreso) details.push(`Ingreso: ${formatDate(request.fechaIngreso)}`);
      terms.textContent = details.join(' · ');

      const message = document.createElement('p');
      message.className = 'request-message-text';
      message.textContent = request.mensaje || 'Sin mensaje adicional.';

      card.append(heading, applicant, price, terms, message);

      if (request.estado === 'PENDIENTE' && request.id !== undefined) {
        const actions = document.createElement('div');
        actions.className = 'request-actions';
        actions.append(
          createRequestAction('Aceptar', 'accept', () =>
            void updateRequestStatus(request.id!, 'ACEPTADA')
          ),
          createRequestAction('Rechazar', 'reject', () =>
            void updateRequestStatus(request.id!, 'RECHAZADA')
          )
        );
        card.append(actions);
      }

      receivedRequestGrid.append(card);
    });
  }

  function renderSentRequests(): void {
    const requests = readRequests()
      .filter((req) => isSentRequest(req))
      .sort(
        (first, second) =>
          new Date(second.fechaSolicitud || 0).getTime() -
          new Date(first.fechaSolicitud || 0).getTime()
      );

    sentRequestGrid.replaceChildren();
    sentRequestCount.textContent = `${requests.length} ${requests.length === 1 ? 'solicitud' : 'solicitudes'}`;
    updateRequestCount();

    if (requests.length === 0) {
      const emptyState = document.createElement('p');
      emptyState.className = 'empty-offers';
      emptyState.textContent = 'Las solicitudes que envíes a otras viviendas aparecerán aquí.';
      sentRequestGrid.append(emptyState);
      return;
    }

    requests.forEach((request) => {
      const card = document.createElement('article');
      card.className = 'request-card';

      const heading = document.createElement('div');
      heading.className = 'request-card-heading';
      const title = document.createElement('h4');
      title.textContent = request.tituloOferta;
      const status = document.createElement('span');
      status.className = `request-status ${request.estado.toLowerCase()}`;
      status.textContent = getRequestStatusLabel(request.estado);
      heading.append(title, status);

      const price = document.createElement('p');
      price.className = 'request-terms';
      price.textContent = `Tu propuesta: ${formatPrice(request.precioPropuesto)} / mes · publicado: ${formatPrice(request.precioPublicado)} / mes`;

      const terms = document.createElement('p');
      terms.className = 'request-terms';
      const details = [`Garantía propuesta: ${formatPrice(request.garantiaPropuesta || 0)}`];
      if (request.fechaIngreso) details.push(`Ingreso: ${formatDate(request.fechaIngreso)}`);
      terms.textContent = details.join(' · ');

      const message = document.createElement('p');
      message.className = 'request-message-text';
      message.textContent = request.mensaje || 'Sin mensaje adicional.';

      card.append(heading, price, terms, message);
      sentRequestGrid.append(card);
    });
  }

  function updateRequestCount(): void {
    const pendingCount = readRequests().filter(
      (req) => req.estado === 'PENDIENTE' && (isReceivedRequest(req) || isSentRequest(req))
    ).length;
    requestCount.textContent = String(pendingCount);
  }

  function createRequestAction(
    label: string,
    action: string,
    callback: () => void
  ): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `request-action-button ${action}`;
    button.textContent = label;
    button.addEventListener('click', callback, { signal });
    return button;
  }

  async function updateRequestStatus(
    requestId: number | string,
    status: 'ACEPTADA' | 'RECHAZADA'
  ): Promise<void> {
    const requests = readRequests();
    const request = requests.find(
      (item) =>
        (String(item.id) === String(requestId) ||
          String(item.clientRequestId) === String(requestId)) &&
        isReceivedRequest(item)
    );
    if (!request || request.estado !== 'PENDIENTE') return;

    const responseDate = new Date().toISOString();
    const otherAcceptedRequest =
      status === 'ACEPTADA' &&
      requests.find(
        (item) =>
          item.id !== request.id &&
          item.solicitanteId === request.solicitanteId &&
          item.estado === 'ACEPTADA'
      );

    const effectiveStatus = otherAcceptedRequest ? 'CANCELADA' : status;
    request.estado = effectiveStatus;
    if (otherAcceptedRequest) {
      request.motivoCancelacion = 'La persona ya aceptó otra vivienda.';
    } else if (status === 'ACEPTADA') {
      requests.forEach((item) => {
        if (
          item.id !== request.id &&
          item.solicitanteId === request.solicitanteId &&
          item.estado === 'PENDIENTE'
        ) {
          item.estado = 'CANCELADA';
          item.motivoCancelacion = 'La persona aceptó otra vivienda.';
          item.fechaRespuesta = responseDate;
        }
      });
    }

    request.fechaRespuesta = responseDate;
    saveRequestsLocal(requests);

    try {
      if (request.id !== undefined) {
        await firstValueFrom(api.actualizarEstadoSolicitud(request.id, effectiveStatus));
      }
    } catch (e) {
      console.warn('No se pudo actualizar estado en el backend:', e);
    }

    renderReceivedRequests();
    renderSentRequests();
    renderOtherOffers();
    renderSimulationTab();
  }

  function formatDate(dateValue?: string | null): string {
    if (!dateValue) return 'Fecha no registrada';
    const date = String(dateValue).includes('T')
      ? new Date(dateValue)
      : new Date(`${dateValue}T00:00:00Z`);
    if (Number.isNaN(date.getTime())) return 'Fecha no registrada';
    return new Intl.DateTimeFormat('es-PE', {
      dateStyle: 'medium',
      timeZone: 'UTC'
    }).format(date);
  }

  function readSimulations(): SimulacionLocal[] {
    try {
      const simulations = JSON.parse(
        localStorage.getItem('nanysmart_simulaciones') ||
          localStorage.getItem('alquismart_simulaciones') ||
          '[]'
      );
      return Array.isArray(simulations) ? simulations : [];
    } catch {
      return [];
    }
  }

  function readAcceptedAgreements(): SolicitudLocal[] {
    return readRequests().filter(
      (request) =>
        request.estado === 'ACEPTADA' && (isReceivedRequest(request) || isSentRequest(request))
    );
  }

  function getSimulationRecord(
    simulations: SimulacionLocal[],
    agreementId: string | number | undefined
  ): SimulacionLocal | undefined {
    return simulations.find((sim) => String(sim.solicitudId) === String(agreementId));
  }

  function saveSimulation(simulations: SimulacionLocal[], simulation: SimulacionLocal): void {
    const existingIndex = simulations.findIndex(
      (item) => String(item.solicitudId) === String(simulation.solicitudId)
    );
    if (existingIndex === -1) {
      simulations.push(simulation);
    } else {
      simulations[existingIndex] = simulation;
    }
    const raw = JSON.stringify(simulations);
    localStorage.setItem('nanysmart_simulaciones', raw);
    localStorage.setItem('alquismart_simulaciones', raw);
  }

  function escapeContractText(value: unknown): string {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function saveGeneratedContract(agreement: SolicitudLocal, simulation: SimulacionLocal): void {
    if (!simulation.condiciones) return;
    const offer = readOffers().find((item) => String(item.id) === String(agreement.ofertaId));
    const c = simulation.condiciones;
    const contract = {
      id: `CTR-${String(agreement.id).replace(/[^a-z0-9]/gi, '').slice(-8)}-${Date.now()}`,
      solicitudId: String(agreement.id),
      estado: 'ACEPTADO',
      fechaAceptacion: simulation.fechaRespuesta,
      propiedad: {
        titulo: agreement.tituloOferta,
        ubicacion: offer?.ubicacion || '',
        direccion: offer?.direccion || '',
        tipo: offer?.tipo || ''
      },
      propietario: {
        id: String(agreement.propietarioId),
        nombre: ownerNameOf(agreement, offer)
      },
      inquilino: {
        id: String(agreement.solicitanteId),
        nombre: String(agreement.solicitanteNombre || agreement.inquilinoNombre || '')
      },
      rentaMensual: Number(agreement.precioPropuesto),
      garantia: Number(c.montoGarantia),
      condiciones: { ...c },
      fechaIngreso: agreement.fechaIngreso || null
    };

    let contracts: Array<Record<string, unknown>> = [];
    try {
      contracts =
        JSON.parse(
          localStorage.getItem('nanysmart_contratos') ||
            localStorage.getItem('alquismart_contratos') ||
            '[]'
        ) || [];
    } catch {
      contracts = [];
    }
    if (!Array.isArray(contracts)) contracts = [];
    const index = contracts.findIndex(
      (item) => String(item['solicitudId']) === String(agreement.id)
    );
    if (index === -1) contracts.push(contract);
    else contracts[index] = contract;

    const raw = JSON.stringify(contracts);
    localStorage.setItem('nanysmart_contratos', raw);
    localStorage.setItem('alquismart_contratos', raw);
  }

  async function pushGeneratedContractToBackend(
    agreement: SolicitudLocal,
    simulation: SimulacionLocal
  ): Promise<ContratoDto | null> {
    if (!simulation.condiciones) return null;
    const c = simulation.condiciones;
    const offer = readOffers().find((item) => String(item.id) === String(agreement.ofertaId));
    const propietario = ownerNameOf(agreement, offer);
    const inquilino = String(agreement.solicitanteNombre || agreement.inquilinoNombre || '').trim();
    const contenido = [
      'CONTRATO DE ARRENDAMIENTO RESIDENCIAL',
      `Inmueble: ${agreement.tituloOferta}`,
      `Propietario: ${propietario}`,
      `Inquilino: ${inquilino}`,
      `Renta mensual: ${formatPrice(Number(agreement.precioPropuesto))}`,
      `Garantía: ${formatPrice(Number(c.montoGarantia))}`,
      `Días de gracia: ${Number(c.diasGracia)}`,
      `Reparaciones menores hasta: ${formatPrice(Number(c.limiteReparacion))}`,
      'Incumplimiento grave:',
      'Ninguna parte podrá apropiarse por la fuerza, retener el inmueble mediante violencia o expulsar a la otra parte.',
      'Queda prohibido usar amenazas, agresiones, allanamientos, desalojo privado o terceras personas sin autorización judicial.',
      'Los conflictos deben resolverse mediante diálogo, mediación, notificación formal y las autoridades competentes.',
      'Solo una autoridad judicial o administrativa podrá ordenar la restitución de la posesión.',
      'Cláusula protegida y descargable desde la pestaña Contratos.'
    ].join('\n');

    try {
      return await firstValueFrom(
        api.guardarContrato({
          solicitudId: String(agreement.id),
          propietarioId: String(agreement.propietarioId),
          inquilinoId: String(agreement.solicitanteId),
          propietarioNombre: propietario,
          inquilinoNombre: inquilino,
          tituloOferta: agreement.tituloOferta,
          rentaMensual: Number(agreement.precioPropuesto),
          estado: 'ACEPTADO',
          fechaAceptacion: simulation.fechaRespuesta,
          contenido
        })
      );
    } catch (e) {
      console.warn('No se pudo guardar el contrato en el backend:', e);
      return null;
    }
  }

  async function syncContractsFromBackend(): Promise<void> {
    try {
      const dbContracts = await firstValueFrom(api.listarContratos());
      if (!Array.isArray(dbContracts) || dbContracts.length === 0) return;

      let contracts: Array<Record<string, unknown>> = [];
      try {
        contracts =
          JSON.parse(
            localStorage.getItem('nanysmart_contratos') ||
              localStorage.getItem('alquismart_contratos') ||
              '[]'
          ) || [];
      } catch {
        contracts = [];
      }
      if (!Array.isArray(contracts)) contracts = [];

      dbContracts.forEach((dbContract) => {
        const index = contracts.findIndex(
          (item) => String(item['solicitudId']) === String(dbContract.solicitudId)
        );
        const contract = {
          id: dbContract.id,
          solicitudId: String(dbContract.solicitudId),
          estado: dbContract.estado,
          fechaAceptacion: dbContract.fechaAceptacion,
          rentaMensual: dbContract.rentaMensual,
          propietario: {
            id: dbContract.propietarioId,
            nombre: dbContract.propietarioNombre || ''
          },
          inquilino: {
            id: dbContract.inquilinoId,
            nombre: dbContract.inquilinoNombre || ''
          },
          propiedad: { titulo: dbContract.tituloOferta },
          contenido: dbContract.contenido
        };
        if (index === -1) contracts.push(contract);
        else contracts[index] = { ...contracts[index], ...contract };
      });

      const raw = JSON.stringify(contracts);
      localStorage.setItem('nanysmart_contratos', raw);
      localStorage.setItem('alquismart_contratos', raw);
      renderContractsTab();
    } catch (e) {
      console.warn('No se pudieron sincronizar los contratos:', e);
    }
  }

  function renderAcceptedContract(agreement: SolicitudLocal, simulation: SimulacionLocal): void {
    if (!simulation.condiciones) return;
    const offer = readOffers().find((item) => String(item.id) === String(agreement.ofertaId));
    const c = simulation.condiciones;
    const ownerName = ownerNameOf(agreement, offer) || 'Propietario';
    const tenantName =
      String(agreement.solicitanteNombre || agreement.inquilinoNombre || '').trim() || 'Inquilino';
    const propertyName = offer?.titulo || agreement.tituloOferta || 'Inmueble';
    const location = [offer?.direccion, offer?.ubicacion].filter(Boolean).join(', ');
    const resolutionPaths: Record<string, string> = {
      dialogo: 'Diálogo directo',
      mediacion: 'Mediación',
      notificacion: 'Notificación formal'
    };

    const contractHtml = `
      <h4>CONTRATO DE ARRENDAMIENTO RESIDENCIAL</h4>
      <p>Contrato generado el ${escapeContractText(formatDate(simulation.fechaRespuesta))} entre <strong>${escapeContractText(ownerName)}</strong>, como propietario, y <strong>${escapeContractText(tenantName)}</strong>, como inquilino.</p>

      <h4>1. Inmueble y duración</h4>
      <p>El inmueble objeto del contrato es <strong>${escapeContractText(propertyName)}</strong>${location ? `, ubicado en ${escapeContractText(location)}` : ''}. La renta mensual acordada es <strong>${formatPrice(Number(agreement.precioPropuesto))}</strong>${agreement.fechaIngreso ? ` y la entrega inicia el ${escapeContractText(formatDate(agreement.fechaIngreso))}` : ''}.</p>

      <h4>2. Garantía y pagos</h4>
      <p>La garantía retenida será de <strong>${formatPrice(Number(c.montoGarantia))}</strong>. Se conceden <strong>${Number(c.diasGracia)} días de gracia</strong> para el pago mensual. Cuando corresponda, el recargo diario será de <strong>${formatPrice(Number(c.recargoDiario))}</strong>.</p>

      <h4>3. Reparaciones y salida anticipada</h4>
      <p>El inquilino asumirá reparaciones menores hasta <strong>${formatPrice(Number(c.limiteReparacion))}</strong>, salvo daños preexistentes acreditados. Para una salida anticipada se requerirá un aviso mínimo de <strong>${Number(c.diasAviso)} días</strong>; si no se cumple, la penalidad fija será de <strong>${formatPrice(Number(c.penalidadSalida))}</strong>.</p>

      <h4>4. Ocupación y prohibiciones</h4>
      <ul>
          <li>Solo las personas expresamente registradas podrán ocupar el inmueble como ocupantes permanentes.</li>
          <li>Queda prohibido alojar huéspedes permanentes, trasladar a terceros a la vivienda o exceder el número de ocupantes acordado sin autorización previa y escrita del propietario.</li>
          <li>Queda prohibido subarrendar, ceder, prestar o transferir total o parcialmente el uso del inmueble sin autorización previa y escrita.</li>
          <li>Queda prohibido utilizar el inmueble para actividades ilícitas, peligrosas, comerciales no autorizadas o generar molestias graves a vecinos y comunidad.</li>
          <li>El inquilino debe cuidar, mantener limpio el inmueble y permitir inspecciones con aviso, salvo emergencia.</li>
      </ul>

      <h4>5. Incumplimientos y resolución</h4>
      <p>Las partes disponen de <strong>${Number(c.plazoRespuesta)} horas</strong> para responder ante un desacuerdo. La vía inicial será <strong>${escapeContractText(resolutionPaths[c.viaResolucion] || 'Diálogo directo')}</strong>. Todo incumplimiento deberá documentarse y podrá derivarse a mediación o a la vía legal correspondiente.</p>

      <h4>6. Incumplimiento grave, apropiación y vías legítimas</h4>
      <ul>
          <li>Ninguna de las partes podrá apropiarse ilegalmente, retener por la fuerza, desocupar mediante violencia ni impedir el ingreso legítimo al inmueble fuera de los procedimientos legales.</li>
          <li>Queda prohibido utilizar amenazas, intimidación, agresiones, allanamientos, servicios privados de desalojo o cualquier tercera persona para expulsar, presionar o desplazar a la otra parte sin autorización judicial.</li>
          <li>Ante impago, daños graves, ocupación indebida o incumplimiento, la parte afectada deberá presentar las evidencias y recurrir primero al diálogo, mediación, notificación formal o a las autoridades y tribunales competentes.</li>
          <li>Solo una autoridad judicial o administrativa competente podrá ordenar la restitución de la posesión. Todo intento de apropiación por medios violentos o ilegales podrá generar responsabilidad penal o civil, según la ley aplicable.</li>
      </ul>

      <h4>7. Liquidación final</h4>
      <p>Al finalizar el contrato, se comprobará el estado del inmueble. La garantía podrá descontarse por daños no preexistentes y reparaciones que correspondan, y el saldo restante deberá devolverse dentro del plazo legal aplicable.</p>

      <p><strong>Declaración de aceptación:</strong> ambas partes aceptaron las condiciones registradas en la simulación antes de la generación de este contrato. Este documento refleja el acuerdo acordado y no sustituye asesoría legal ni registro oficial si la ley exige formalidades adicionales.</p>

      <div class="contract-signatures">
          <div class="contract-signature"><strong>${escapeContractText(ownerName)}</strong><br>Propietario</div>
          <div class="contract-signature"><strong>${escapeContractText(tenantName)}</strong><br>Inquilino</div>
      </div>
    `;

    if (acceptedContractDocument) acceptedContractDocument.innerHTML = contractHtml;
    if (acceptedContractPanel) acceptedContractPanel.hidden = false;
    if (contractDocument) contractDocument.innerHTML = contractHtml;
    saveGeneratedContract(agreement, simulation);
  }

  function mapBackendSimulation(db: SimulacionDto): SimulacionLocal {
    return {
      solicitudId: String(db.solicitudId),
      propietarioId: db.propietarioId,
      inquilinoId: db.inquilinoId,
      tituloOferta: db.tituloOferta,
      condiciones: {
        montoGarantia: db.montoGarantia,
        diasGracia: db.diasGracia,
        recargoDiario: db.recargoDiario,
        limiteReparacion: db.limiteReparacion,
        diasAviso: db.diasAviso,
        penalidadSalida: db.penalidadSalida,
        plazoRespuesta: db.plazoRespuesta,
        viaResolucion: db.viaResolucion
      },
      estado: db.estado,
      motivoRechazo: db.motivoRechazo,
      fechaRespuesta: db.fechaRespuesta,
      resultados: {}
    };
  }

  async function pushSimulationToBackend(simulation: SimulacionLocal): Promise<void> {
    if (!simulation?.condiciones) return;
    const c = simulation.condiciones;
    try {
      await firstValueFrom(
        api.guardarSimulacion({
          solicitudId: String(simulation.solicitudId),
          propietarioId: simulation.propietarioId,
          inquilinoId: simulation.inquilinoId,
          tituloOferta: simulation.tituloOferta || '',
          montoGarantia: Number(c.montoGarantia),
          diasGracia: Number(c.diasGracia),
          recargoDiario: Number(c.recargoDiario),
          limiteReparacion: Number(c.limiteReparacion),
          diasAviso: Number(c.diasAviso),
          penalidadSalida: Number(c.penalidadSalida),
          plazoRespuesta: Number(c.plazoRespuesta),
          viaResolucion: c.viaResolucion
        })
      );
    } catch (e) {
      console.warn('No se pudo guardar la simulación en el backend:', e);
    }
  }

  async function syncSimulationsFromBackend(): Promise<void> {
    try {
      const dbSimulations = await firstValueFrom(api.listarSimulaciones());
      if (!Array.isArray(dbSimulations) || dbSimulations.length === 0) return;

      const simulations = readSimulations();
      dbSimulations.forEach((db) => {
        const idx = simulations.findIndex(
          (item) => String(item.solicitudId) === String(db.solicitudId)
        );
        const mapped = mapBackendSimulation(db);
        if (idx === -1) {
          simulations.push(mapped);
        } else {
          mapped.resultados = simulations[idx].resultados || {};
          mapped.costoReparacionSimulado = simulations[idx].costoReparacionSimulado;
          const prevEstado = simulations[idx].estado;
          if (
            mapped.estado === 'PENDIENTE' &&
            prevEstado &&
            ['ACEPTADA', 'RECHAZADA'].includes(prevEstado)
          ) {
            mapped.estado = prevEstado;
            mapped.motivoRechazo = simulations[idx].motivoRechazo;
            mapped.fechaRespuesta = simulations[idx].fechaRespuesta;
          }
          simulations[idx] = mapped;
        }
      });
      const raw = JSON.stringify(simulations);
      localStorage.setItem('nanysmart_simulaciones', raw);
      localStorage.setItem('alquismart_simulaciones', raw);
      renderSimulationTab();
    } catch {
      // Continuar con caché local si el backend no está disponible
    }
  }

  function renderSimulationTab(): void {
    if (simulationCategory.options.length === 0) populateSimulationCategories();

    const agreements = readAcceptedAgreements();
    simulationCount.textContent = String(agreements.length);
    simulationGate.hidden = agreements.length > 0;
    simulationWorkspace.hidden = agreements.length === 0;
    scenarioGate.hidden = agreements.length > 0;
    scenarioWorkspace.hidden = agreements.length === 0;

    if (agreements.length === 0) {
      simulationAgreementSelect.replaceChildren();
      scenarioAgreementSelect.replaceChildren();
      selectedSimulationAgreementId = '';
      renderContractsTab();
      return;
    }

    const previousSelection =
      selectedSimulationAgreementId ||
      simulationAgreementSelect.value ||
      scenarioAgreementSelect.value;
    simulationAgreementSelect.replaceChildren();
    scenarioAgreementSelect.replaceChildren();

    agreements.forEach((agreement) => {
      const counterpart = isReceivedRequest(agreement)
        ? `Inquilino: ${agreement.solicitanteNombre}`
        : 'Acuerdo aceptado';
      [simulationAgreementSelect, scenarioAgreementSelect].forEach((select) => {
        const option = document.createElement('option');
        option.value = String(agreement.id);
        option.textContent = `${agreement.tituloOferta} · ${counterpart}`;
        select.append(option);
      });
    });

    selectedSimulationAgreementId = agreements.some((item) => String(item.id) === previousSelection)
      ? previousSelection
      : String(agreements[0].id);
    simulationAgreementSelect.value = selectedSimulationAgreementId;
    scenarioAgreementSelect.value = selectedSimulationAgreementId;
    renderSelectedSimulation();
    renderContractsTab();
  }

  function syncAcceptedAgreement(agreementId: string): void {
    selectedSimulationAgreementId = agreementId;
    simulationAgreementSelect.value = agreementId;
    scenarioAgreementSelect.value = agreementId;
    renderSelectedSimulation();
  }

  function syncContractAgreement(agreementId: string): void {
    selectedContractAgreementId = agreementId;
    renderContractsTab();
  }

  function renderContractsTab(): void {
    const simulations = readSimulations();
    const acceptedContracts = readAcceptedAgreements().filter((agreement) => {
      const simulation = getSimulationRecord(simulations, agreement.id);
      return simulation?.estado === 'ACEPTADA' && Boolean(simulation.condiciones);
    });

    if (activeContractCount) {
      activeContractCount.textContent = String(acceptedContracts.length);
    }

    contractsGate.hidden = acceptedContracts.length > 0;
    contractsWorkspace.hidden = acceptedContracts.length === 0;
    contractAgreementSelect.replaceChildren();

    if (acceptedContracts.length === 0) {
      selectedContractAgreementId = '';
      contractAgreementSummary.textContent = '';
      contractDocument.replaceChildren();
      return;
    }

    acceptedContracts.forEach((agreement) => {
      const option = document.createElement('option');
      option.value = String(agreement.id);
      option.textContent = `${agreement.tituloOferta} · Contrato aceptado`;
      contractAgreementSelect.append(option);
    });

    const validSelection = acceptedContracts.some(
      (item) => String(item.id) === selectedContractAgreementId
    );
    selectedContractAgreementId = validSelection
      ? selectedContractAgreementId
      : String(acceptedContracts[0].id);
    contractAgreementSelect.value = selectedContractAgreementId;

    const agreement = acceptedContracts.find(
      (item) => String(item.id) === selectedContractAgreementId
    );
    if (!agreement) return;
    const simulation = getSimulationRecord(simulations, agreement.id);
    if (!simulation) return;
    contractAgreementSummary.textContent = `${agreement.tituloOferta} · renta acordada: ${formatPrice(agreement.precioPropuesto)} / mes`;
    renderAcceptedContract(agreement, simulation);
  }

  function getSelectedAcceptedAgreement(): SolicitudLocal | null {
    const selectedId =
      selectedSimulationAgreementId ||
      simulationAgreementSelect.value ||
      scenarioAgreementSelect.value;
    return (
      readAcceptedAgreements().find((agreement) => String(agreement.id) === selectedId) || null
    );
  }

  function renderSelectedSimulation(): void {
    const agreement = getSelectedAcceptedAgreement();
    if (!agreement) return;

    const isOwner = isReceivedRequest(agreement);
    const simulation = getSimulationRecord(readSimulations(), agreement.id);
    const conditions = simulation?.condiciones;

    simulationAgreementSummary.textContent = `${agreement.tituloOferta} · renta acordada: ${formatPrice(agreement.precioPropuesto)} / mes`;
    scenarioAgreementSummary.textContent = simulationAgreementSummary.textContent;
    simulationConditionsForm.hidden = !isOwner;
    simulationWaiting.hidden = isOwner || Boolean(conditions);
    simulationConditionsSummary.hidden = !conditions;
    simulationQuickCases.hidden = !conditions;
    simulationCases.hidden = !conditions;
    scenarioConditionsSummary.hidden = !conditions;
    scenarioConditionsPrompt.hidden = !isOwner || Boolean(conditions);
    scenarioWaiting.hidden = isOwner || Boolean(conditions);

    const simEstado = simulation?.estado || 'PENDIENTE';
    simulationOwnerStatus.hidden = !(isOwner && conditions);
    simulationResponsePanel.hidden = !(!isOwner && conditions);

    if (isOwner && conditions) {
      const rechazada = simEstado === 'RECHAZADA';
      const aceptada = simEstado === 'ACEPTADA';
      simulationOwnerStatusBadge.textContent = rechazada
        ? 'Rechazada'
        : aceptada
          ? 'Aceptada'
          : 'Pendiente de respuesta';
      simulationOwnerStatusBadge.className = `simulation-response-badge ${rechazada ? 'rechazada' : aceptada ? 'aceptada' : 'pendiente'}`;
      simulationOwnerStatusText.textContent = rechazada
        ? `El inquilino rechazó las condiciones${simulation?.motivoRechazo ? `: "${simulation.motivoRechazo}"` : '.'} Puedes ajustarlas y volver a guardar.`
        : aceptada
          ? 'El inquilino aceptó todas las condiciones. El contrato final ya está disponible.'
          : 'Esperando que el inquilino acepte o rechace estas condiciones.';
    }

    if (!isOwner && conditions) {
      const yaRespondio = simEstado === 'RECHAZADA' || simEstado === 'ACEPTADA';
      simulationResponseStatus.hidden = !yaRespondio;
      simulationResponseMessage.textContent = '';
      simulationResponseMessage.className = 'property-message';

      if (yaRespondio) {
        const rechazada = simEstado === 'RECHAZADA';
        simulationResponseBadge.textContent = rechazada ? 'Rechazada' : 'Aceptada';
        simulationResponseBadge.className = `simulation-response-badge ${rechazada ? 'rechazada' : 'aceptada'}`;
        simulationResponseText.textContent = rechazada
          ? 'Rechazaste estas condiciones. El propietario puede ajustarlas y volver a guardar.'
          : 'Aceptaste estas condiciones del acuerdo.';
        simulationRejectReason.value = simulation?.motivoRechazo || '';
      } else {
        simulationRejectReason.value = '';
      }

      simulationRejectButton.disabled = yaRespondio;
      simulationRejectReason.disabled = yaRespondio;
      simulationAcceptButton.disabled = yaRespondio;
      simulationRejectButton.textContent =
        yaRespondio && simEstado === 'RECHAZADA' ? 'Condiciones rechazadas' : 'Rechazar condiciones';
      simulationAcceptButton.textContent =
        yaRespondio && simEstado === 'ACEPTADA'
          ? 'Condiciones aceptadas'
          : 'Aceptar condiciones y generar contrato';
    }

    if (isOwner) {
      const values: Record<string, string | number> = conditions
        ? {
            ...conditions,
            montoGarantia:
              conditions.montoGarantia !== undefined
                ? conditions.montoGarantia
                : Number(agreement.garantiaPropuesta || 0)
          }
        : {
            montoGarantia: Number(agreement.garantiaPropuesta || 0),
            diasGracia: 5,
            recargoDiario: 0,
            limiteReparacion: 200,
            diasAviso: 30,
            penalidadSalida: 1,
            plazoRespuesta: 48,
            viaResolucion: 'dialogo'
          };
      Object.entries(values).forEach(([name, value]) => {
        const control = simulationConditionsForm.elements.namedItem(name) as
          | HTMLInputElement
          | HTMLSelectElement
          | null;
        if (control) {
          control.value = String(value);
        }
      });
    }

    if (conditions) {
      renderSimulationConditionsInto(conditions, simulationConditionsDetails);
      renderSimulationConditionsInto(conditions, scenarioConditionsDetails);
      updateSimulationInputs();
      renderQuickSimulationResults(simulation?.resultados || {});

      const depositVal =
        conditions.montoGarantia !== undefined
          ? conditions.montoGarantia
          : Number(agreement.garantiaPropuesta || 0);

      const depositInput = root.querySelector<HTMLInputElement>('#quickDepositAmount');
      const depositHelper = root.querySelector<HTMLElement>('#quickDepositHelper');
      if (depositInput) {
        depositInput.value = String(depositVal);
      }
      if (depositHelper) {
        depositHelper.textContent = `Jalado de las condiciones del propietario: ${formatPrice(depositVal)}.`;
      }

      const damageInput = root.querySelector<HTMLInputElement>('#quickDamageCost');
      const damageHelper = root.querySelector<HTMLElement>('#quickDamageHelper');
      if (damageInput) {
        if (simulation?.costoReparacionSimulado !== undefined) {
          damageInput.value = String(simulation.costoReparacionSimulado);
          if (damageHelper) {
            damageHelper.textContent = `Costo cargado de la última reparación simulada: ${formatPrice(simulation.costoReparacionSimulado)}.`;
          }
        } else {
          damageInput.value = '0';
          if (damageHelper) {
            damageHelper.textContent = 'Sincronizado con la última reparación simulada.';
          }
        }
      }
    } else {
      simulationScenarioResult.textContent = '';
    }

    if (simulation?.estado === 'ACEPTADA' && conditions) {
      renderAcceptedContract(agreement, simulation);
    } else {
      if (acceptedContractPanel) acceptedContractPanel.hidden = true;
      if (contractDocument) contractDocument.replaceChildren();
    }
  }

  function renderSimulationConditionsInto(
    conditions: CondicionesLocales,
    container: HTMLElement
  ): void {
    const agreement = getSelectedAcceptedAgreement();
    const depositAmount =
      conditions.montoGarantia !== undefined
        ? conditions.montoGarantia
        : Number(agreement?.garantiaPropuesta || 0);

    const resolutionPaths: Record<string, string> = {
      dialogo: 'Diálogo directo',
      mediacion: 'Mediación',
      notificacion: 'Notificación formal'
    };
    const items = [
      `Garantía acordada: ${formatPrice(depositAmount)}`,
      `Gracia para pagos: ${conditions.diasGracia} días`,
      `Recargo diario: ${formatPrice(conditions.recargoDiario)}`,
      `Límite de reparaciones menores: ${formatPrice(conditions.limiteReparacion)}`,
      `Aviso de salida: ${conditions.diasAviso} días`,
      `Penalidad por salida: ${formatPrice(conditions.penalidadSalida)}`,
      `Respuesta a desacuerdos: ${conditions.plazoRespuesta} horas`,
      `Vía de resolución: ${resolutionPaths[conditions.viaResolucion] || conditions.viaResolucion}`
    ];
    container.replaceChildren();
    items.forEach((text) => {
      const item = document.createElement('span');
      item.className = 'simulation-condition-item';
      item.textContent = text;
      container.append(item);
    });
  }

  function populateSimulationCategories(): void {
    SIMULATION_SCENARIO_GROUPS.forEach((group, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = group.name;
      simulationCategory.append(option);
    });
    populateSimulationScenarios();
  }

  function populateSimulationScenarios(): void {
    const group = SIMULATION_SCENARIO_GROUPS[Number(simulationCategory.value)];
    simulationScenario.replaceChildren();
    if (!group) return;

    group.situations.forEach((situation, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = situation;
      simulationScenario.append(option);
    });
    updateSimulationInputs();
  }

  function getSelectedScenario() {
    const group = SIMULATION_SCENARIO_GROUPS[Number(simulationCategory.value)];
    const situation = group?.situations[Number(simulationScenario.value)];
    return group && situation ? { group, situation, key: `${group.name}::${situation}` } : null;
  }

  function updateSimulationInputs(): void {
    const selected = getSelectedScenario();
    if (!selected) return;

    const { group, key } = selected;
    const showAmount = group.fields.includes('amount');
    const showDays = group.fields.includes('days');
    simulationAmountField.hidden = !showAmount;
    simulationDaysField.hidden = !showDays;

    const amountLabels: Record<string, string> = {
      'Pagos y dinero': 'Monto pagado, reclamado o en discusión (S/)',
      'Estado y daños del inmueble': 'Costo estimado del daño (S/)',
      'Reparaciones y mantenimiento': 'Costo estimado de reparación (S/)',
      Mascotas: 'Costo estimado del daño (S/)',
      Contrato: 'Monto relacionado con la condición (S/)',
      'Situaciones especiales': 'Costo estimado del impacto (S/)'
    };
    const daysLabels: Record<string, string> = {
      'Pagos y dinero': 'Días de retraso o plazo discutido',
      'Reparaciones y mantenimiento': 'Días de demora o plazo discutido',
      Contrato: 'Días de aviso o plazo discutido',
      'Situaciones especiales': 'Días de afectación o plazo transcurrido'
    };
    simulationAmountLabel.textContent = amountLabels[group.name] || 'Monto relacionado (S/)';
    simulationDaysLabel.textContent = daysLabels[group.name] || 'Días relacionados';

    const result = getSimulationRecord(readSimulations(), getSelectedAcceptedAgreement()?.id)
      ?.resultados?.[key];
    simulationScenarioResult.textContent = result?.resultado || '';
  }

  function simulateScenario(): void {
    const agreement = getSelectedAcceptedAgreement();
    if (!agreement) return;

    const simulations = readSimulations();
    const simulation = getSimulationRecord(simulations, agreement.id);
    if (!simulation?.condiciones) return;

    const selected = getSelectedScenario();
    if (!selected) return;

    const formData = new FormData(simulationScenarioForm);
    const conditions = simulation.condiciones;
    const monthlyRent = Number(agreement.precioPropuesto);
    const amount = Number(formData.get('monto')) || 0;
    const days = Number(formData.get('dias')) || 0;
    const details = String(formData.get('detalles') || '').trim();
    const issue = selected.situation.toLowerCase();
    let result = '';

    if (selected.group.name === 'Pagos y dinero' && issue.includes('retraso en el pago')) {
      const chargedDays = Math.max(0, days - conditions.diasGracia);
      const surcharge = chargedDays * conditions.recargoDiario;
      const outstanding = amount > 0 ? Math.max(0, monthlyRent - amount) : monthlyRent;
      result =
        chargedDays === 0
          ? `Para “${selected.situation}”, ${days} días están dentro de los ${conditions.diasGracia} días de gracia. Saldo estimado: ${formatPrice(outstanding)}; no se aplica recargo.`
          : `Para “${selected.situation}”, saldo estimado: ${formatPrice(outstanding)} más ${formatPrice(surcharge)} de recargo por ${chargedDays} días. Total: ${formatPrice(outstanding + surcharge)}.`;
    } else if (selected.group.name === 'Pagos y dinero' && issue.includes('falta total de pago')) {
      const surcharge = Math.max(0, days - conditions.diasGracia) * conditions.recargoDiario;
      result = `Para “${selected.situation}”, la renta pendiente sería ${formatPrice(monthlyRent)}${surcharge ? ` más ${formatPrice(surcharge)} de recargo simulado` : ''}. Verifiquen comprobantes y fechas antes de concluir un incumplimiento.`;
    } else if (selected.group.name === 'Pagos y dinero' && issue.includes('pago parcial')) {
      const remaining = Math.max(0, monthlyRent - amount);
      const surcharge = Math.max(0, days - conditions.diasGracia) * conditions.recargoDiario;
      result = `Para “${selected.situation}”, si se abonaron ${formatPrice(amount)}, quedaría un saldo estimado de ${formatPrice(remaining)}${surcharge ? ` y ${formatPrice(surcharge)} de recargo posible` : ''}.`;
    } else if (selected.group.name === 'Pagos y dinero' && issue.includes('garantía')) {
      const agreedGuarantee = Number(agreement.garantiaPropuesta) || 0;
      const proposedReturn = Math.max(0, agreedGuarantee - amount);
      result = `Para “${selected.situation}”, la garantía acordada es ${formatPrice(agreedGuarantee)}. Si se retuvieran ${formatPrice(amount)}, la devolución estimada sería ${formatPrice(proposedReturn)}. Comparen inventario y evidencias antes de acordar descuentos.`;
    } else if (
      selected.group.name === 'Pagos y dinero' &&
      issue.includes('cambio del monto del alquiler')
    ) {
      const difference = amount - monthlyRent;
      result = `Para “${selected.situation}”, la renta aceptada es ${formatPrice(monthlyRent)}. El monto indicado (${formatPrice(amount)}) ${difference > 0 ? `la supera por ${formatPrice(difference)}` : difference < 0 ? `es menor por ${formatPrice(Math.abs(difference))}` : 'coincide con ella'}.`;
    } else if (selected.group.name === 'Pagos y dinero' && issue.includes('penalidad')) {
      const expectedPenalty = Math.max(0, days - conditions.diasGracia) * conditions.recargoDiario;
      const difference = amount - expectedPenalty;
      result = `Para “${selected.situation}”, la penalidad según ${days} días y las condiciones sería ${formatPrice(expectedPenalty)}. El monto discutido (${formatPrice(amount)}) ${difference > 0 ? `supera la proyección en ${formatPrice(difference)}` : difference < 0 ? `está ${formatPrice(Math.abs(difference))} por debajo de la proyección` : 'coincide con la proyección'}.`;
    } else if (selected.group.name === 'Pagos y dinero') {
      result = `Para “${selected.situation}”, el monto registrado para revisar es ${formatPrice(amount)}. Comparen el contrato, los movimientos y sus comprobantes; la renta acordada figura como ${formatPrice(monthlyRent)} mensuales.`;
    } else if (
      ['Estado y daños del inmueble', 'Reparaciones y mantenimiento', 'Mascotas'].includes(
        selected.group.name
      )
    ) {
      const estimate = amount ? `Costo indicado: ${formatPrice(amount)}. ` : '';
      const limit = conditions.limiteReparacion;
      if (amount) {
        simulation.costoReparacionSimulado = amount;
        const damageInput = root.querySelector<HTMLInputElement>('#quickDamageCost');
        const damageHelper = root.querySelector<HTMLElement>('#quickDamageHelper');
        if (damageInput) damageInput.value = String(amount);
        if (damageHelper) {
          damageHelper.textContent = `Sincronizado con la reparación simulada: ${formatPrice(amount)}.`;
        }
      }
      let costProjection = amount
        ? amount <= limit
          ? `Está dentro del límite de ${formatPrice(limit)} para reparaciones menores que el propietario asignó al inquilino.`
          : `Supera el límite de ${formatPrice(limit)} para reparaciones menores que el propietario asignó al inquilino.`
        : `El límite acordado para reparaciones menores es ${formatPrice(limit)}.`;
      if (
        selected.group.name === 'Reparaciones y mantenimiento' &&
        (issue.includes('no responde') || issue.includes('demora') || issue.includes('coordinar'))
      ) {
        const elapsedHours = days * 24;
        const overdueHours = Math.max(0, elapsedHours - conditions.plazoRespuesta);
        costProjection +=
          overdueHours > 0
            ? ` Han pasado ${elapsedHours} horas y se supera el plazo de respuesta de ${conditions.plazoRespuesta} horas por ${overdueHours} horas.`
            : ` El tiempo indicado (${elapsedHours} horas) está dentro del plazo de respuesta de ${conditions.plazoRespuesta} horas.`;
      }
      result = `Para “${selected.situation}”, ${estimate}${costProjection} Registren fotos, causa y cotización; el cálculo no determina automáticamente quién tiene responsabilidad.`;
    } else if (issue.includes('terminar anticipadamente') || issue.includes('salida anticipada')) {
      const noticeDays = days;
      const penalty = Number(conditions.penalidadSalida) || 0;
      result =
        noticeDays >= conditions.diasAviso
          ? `Para “${selected.situation}”, el aviso de ${noticeDays} días cumple los ${conditions.diasAviso} días definidos. La simulación no calcula penalidad por falta de aviso.`
          : `Para “${selected.situation}”, faltarían ${conditions.diasAviso - noticeDays} días para cumplir el aviso definido. La penalidad de referencia sería ${formatPrice(penalty)}.`;
    } else {
      const paths: Record<string, string> = {
        dialogo: 'diálogo directo entre las partes',
        mediacion: 'mediación',
        notificacion: 'notificación formal'
      };
      const extra = details ? ` Detalle aportado: ${details}.` : '';
      const amountText = amount ? ` Monto estimado relacionado: ${formatPrice(amount)}.` : '';
      const daysText = days ? ` Tiempo transcurrido indicado: ${days} días.` : '';
      result = `Escenario: ${selected.situation} La vía inicial definida es ${paths[conditions.viaResolucion] || conditions.viaResolucion}. Plazo de respuesta: ${conditions.plazoRespuesta} horas.${amountText}${daysText}${extra} Revisen el contrato y las evidencias antes de acordar una medida.`;
    }

    simulation.resultados = simulation.resultados || {};
    simulation.resultados[selected.key] = {
      categoria: selected.group.name,
      situacion: selected.situation,
      resultado: result,
      simuladoPor: ownerId,
      simuladoEn: new Date().toISOString()
    };
    saveSimulation(simulations, simulation);
    simulationScenarioResult.textContent = result;
  }

  function renderQuickSimulationResults(results: Record<string, ResultadoSimulacion>): void {
    const resultTargets: Record<string, string> = {
      pago: 'quickPaymentResult',
      reparacion: 'quickRepairResult',
      salida: 'quickExitResult',
      garantia: 'quickDepositResult'
    };

    Object.entries(resultTargets).forEach(([scenario, targetId]) => {
      const target = root.querySelector<HTMLElement>(`#${targetId}`);
      if (!target) return;
      const resObj = results[`rapido:${scenario}`];
      target.textContent = resObj?.resultado || '';
      target.className = resObj?.tipo ? `simulation-result ${resObj.tipo}` : 'simulation-result';
    });
  }

  function simulateQuickScenario(form: HTMLFormElement): void {
    const agreement = getSelectedAcceptedAgreement();
    if (!agreement) return;

    const simulations = readSimulations();
    const simulation = getSimulationRecord(simulations, agreement.id);
    if (!simulation?.condiciones) return;

    const formData = new FormData(form);
    const conditions = simulation.condiciones;
    const monthlyRent = Number(agreement.precioPropuesto);
    const scenario = form.dataset['quickCase'] || '';
    let result = '';
    let statusType = 'info';

    if (scenario === 'pago') {
      const daysLate = Number(formData.get('dias'));
      const chargedDays = Math.max(0, daysLate - conditions.diasGracia);
      const surcharge = chargedDays * conditions.recargoDiario;
      result =
        chargedDays === 0
          ? `Con ${daysLate} días de retraso, el pago queda dentro de los ${conditions.diasGracia} días de gracia. No se aplica recargo.`
          : `Se aplicarían ${formatPrice(surcharge)} de recargo por ${chargedDays} días. Total estimado: ${formatPrice(monthlyRent + surcharge)}.`;
    } else if (scenario === 'reparacion') {
      const amount = Number(formData.get('monto')) || 0;
      const responsible = amount <= conditions.limiteReparacion ? 'inquilino' : 'propietario';
      result = `Según el límite acordado (${formatPrice(conditions.limiteReparacion)}), esta reparación de ${formatPrice(amount)} correspondería al ${responsible}.`;
      simulation.costoReparacionSimulado = amount;

      const damageInput = root.querySelector<HTMLInputElement>('#quickDamageCost');
      const damageHelper = root.querySelector<HTMLElement>('#quickDamageHelper');
      if (damageInput) damageInput.value = String(amount);
      if (damageHelper) {
        damageHelper.textContent = `Actualizado con la última reparación simulada: ${formatPrice(amount)}.`;
      }
    } else if (scenario === 'salida') {
      const noticeDays = Number(formData.get('dias'));
      const penalty = Number(conditions.penalidadSalida) || 0;
      result =
        noticeDays >= conditions.diasAviso
          ? `El aviso de ${noticeDays} días cumple los ${conditions.diasAviso} días acordados. No se aplicaría penalidad.`
          : `Faltarían ${conditions.diasAviso - noticeDays} días de aviso. La penalidad simulada sería ${formatPrice(penalty)}.`;
    } else if (scenario === 'garantia') {
      const deposit = Number(
        formData.get('montoGarantia') ||
          conditions.montoGarantia ||
          agreement.garantiaPropuesta ||
          0
      );
      const appliesToRent = formData.get('aplicaAlquiler') === 'si';
      const damage = Number(formData.get('montoDanios')) || 0;
      const rent = Number(agreement.precioPropuesto) || 0;
      const saldoDisponible = deposit - damage;

      if (appliesToRent) {
        if (saldoDisponible >= rent) {
          const saldoFinal = saldoDisponible - rent;
          statusType = 'success';
          result = `La garantía disponible tras reparaciones (${formatPrice(deposit)}${damage > 0 ? ` menos ${formatPrice(damage)} = ${formatPrice(saldoDisponible)}` : ''}) CUBRE la cuota de alquiler de ${formatPrice(rent)}. SÍ se puede renovar/pagar un mes más de alquiler con la garantía.${saldoFinal > 0 ? ` Queda un saldo restante a favor del inquilino de ${formatPrice(saldoFinal)}, el cual debe ser devuelto en un plazo máximo de 15 días tras finalizar el contrato.` : ' No queda saldo sobrante a devolver.'}`;
        } else {
          const faltante = rent - saldoDisponible;
          statusType = 'warning';
          result = `Garantía (${formatPrice(deposit)}) - Reparaciones/Daños (${formatPrice(damage)}) = ${formatPrice(saldoDisponible)} disponibles. Al ser menor que la cuota de alquiler mensual (${formatPrice(rent)}), NO se puede renovar un mes más el alquiler con la garantía. El inquilino deberá abonar una diferencia de ${formatPrice(faltante)} para poder cubrir el mes.`;
        }
      } else if (damage === 0) {
        statusType = 'success';
        result = `No hay deducciones por daños ni deudas. El propietario devolverá el 100% de la garantía (${formatPrice(deposit)}) en un plazo máximo de 15 días posteriores a la entrega del inmueble.`;
      } else if (saldoDisponible >= 0) {
        statusType = 'info';
        result = `Garantía (${formatPrice(deposit)}) - Reparaciones/Daños (${formatPrice(damage)}) = Saldo a favor del inquilino de ${formatPrice(saldoDisponible)}. Se devolverá en un plazo máximo de 15 días tras finalizar el contrato.`;
      } else {
        const deuda = Math.abs(saldoDisponible);
        statusType = 'warning';
        result = `Garantía (${formatPrice(deposit)}) - Reparaciones/Daños (${formatPrice(damage)}) = Saldo negativo de -${formatPrice(deuda)}. La garantía no cubre el costo total de reparaciones; el inquilino deberá abonar ${formatPrice(deuda)} adicionales.`;
      }
    }

    simulation.resultados = simulation.resultados || {};
    simulation.resultados[`rapido:${scenario}`] = {
      resultado: result,
      tipo: statusType,
      simuladoPor: ownerId,
      simuladoEn: new Date().toISOString()
    };
    saveSimulation(simulations, simulation);
    renderQuickSimulationResults(simulation.resultados);
  }

  function createOfferCard(offer: OfertaDto): HTMLElement {
    const card = document.createElement('article');
    card.className = 'rental-card';

    const photo = document.createElement('div');
    photo.className = 'rental-photo';
    if (offer.foto) {
      const image = document.createElement('img');
      image.src = offer.foto;
      image.alt = offer.titulo;
      photo.append(image);
    } else {
      photo.classList.add('rental-photo-placeholder');
      photo.textContent = 'Sin foto';
    }

    const badge = document.createElement('span');
    badge.className = 'listing-badge';
    badge.textContent = offer.tipo;
    photo.append(badge);

    const details = document.createElement('div');
    details.className = 'rental-details';

    const location = document.createElement('p');
    location.className = 'rental-location';
    location.textContent = offer.ubicacion;

    const title = document.createElement('h3');
    title.textContent = offer.titulo;

    const description = document.createElement('p');
    description.className = 'rental-description';
    description.textContent = offer.descripcion;

    const features = document.createElement('span');
    features.className = 'offer-features';
    const bedroomsLabel = offer.dormitorios === 1 ? 'dormitorio' : 'dormitorios';
    const bathroomsLabel = offer.banos === 1 ? 'baño' : 'baños';
    features.textContent = `${offer.dormitorios} ${bedroomsLabel} · ${offer.banos} ${bathroomsLabel} · ${offer.area} m²`;

    const footer = document.createElement('div');
    footer.className = 'rental-footer';
    footer.append(features, createPrice(offer.precio));

    details.append(location, title, description, footer);

    if (offer.direccion) {
      const address = document.createElement('p');
      address.className = 'offer-extra';
      address.textContent = `Dirección: ${offer.direccion}`;
      details.append(address);
    }
    const garantia = offer.garantia || 0;
    const mantenimiento = offer.mantenimiento || 0;
    if (garantia > 0 || mantenimiento > 0) {
      const costs = document.createElement('p');
      costs.className = 'offer-extra';
      const extras: string[] = [];
      if (garantia > 0) extras.push(`Garantía: ${formatPrice(garantia)}`);
      if (mantenimiento > 0) extras.push(`Mantenimiento: ${formatPrice(mantenimiento)}/mes`);
      costs.textContent = extras.join(' · ');
      details.append(costs);
    }

    if (isMyOffer(offer)) {
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'delete-offer-button';
      deleteButton.textContent = 'Eliminar publicación';
      deleteButton.addEventListener('click', () => void deleteUserOffer(offer), { signal });
      details.append(deleteButton);
    } else if (offer.propietarioId) {
      const actionArea = document.createElement('div');
      actionArea.className = 'offer-request-area';
      const existingRequest = getApplicantRequest(offer);
      const acceptedRequest = getAcceptedRequestFor(ownerId);

      if (existingRequest && existingRequest.estado !== 'RECHAZADA') {
        const requestStatus = document.createElement('p');
        requestStatus.className = `request-status-note ${existingRequest.estado.toLowerCase()}`;
        requestStatus.textContent = getRequestStatusLabel(existingRequest.estado);
        actionArea.append(requestStatus);
      } else if (acceptedRequest) {
        const requestStatus = document.createElement('p');
        requestStatus.className = 'request-status-note aceptada';
        requestStatus.textContent = 'Ya tienes una solicitud aceptada.';
        actionArea.append(requestStatus);
      } else {
        const requestButton = document.createElement('button');
        requestButton.type = 'button';
        requestButton.className = 'request-offer-button';
        requestButton.textContent = 'Mandar solicitud de aceptación';
        requestButton.addEventListener('click', () => openAcceptanceDialog(offer), { signal });
        actionArea.append(requestButton);
      }

      details.append(actionArea);
    }

    card.append(photo, details);
    return card;
  }

  function createPrice(amount: number): HTMLElement {
    const price = document.createElement('strong');
    price.append(document.createTextNode(formatPrice(amount)));
    const period = document.createElement('small');
    period.textContent = ' / mes';
    price.append(period);
    return price;
  }

  function formatPrice(amount: number): string {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN',
      maximumFractionDigits: 0
    }).format(amount || 0);
  }

  function resizePhoto(file: File): Promise<string> {
    if (!file.type.startsWith('image/')) {
      return Promise.reject(new Error('Selecciona un archivo de imagen.'));
    }
    if (file.size > 8 * 1024 * 1024) {
      return Promise.reject(new Error('La foto debe pesar menos de 8 MB.'));
    }

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer la foto.'));
      reader.onload = () => {
        const image = new Image();
        image.onerror = () => reject(new Error('No se pudo procesar la foto.'));
        image.onload = () => {
          const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(image.width * scale);
          canvas.height = Math.round(image.height * scale);
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.78));
        };
        image.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  const logoutButton = q<HTMLButtonElement>('#logoutButton');
  logoutButton.addEventListener(
    'click',
    () => {
      auth.cerrarSesion('/');
    },
    { signal }
  );

  return () => controller.abort();
}
