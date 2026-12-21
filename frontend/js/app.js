const REGEX_NUMERO_VUELO = /^[A-Z]{2}\d{4}$/;
const REGEX_IATA = /^[A-Z]{3}$/;
const LIMIT = 6;

const state = {
  page: 1,
  totalPages: 1,
  vueloAEliminar: null
};

const alertContainer = document.getElementById('alertContainer');
const loadingSpinner = document.getElementById('loadingSpinner');
const vuelosBody = document.getElementById('vuelosBody');
const totalResultados = document.getElementById('totalResultados');
const infoPagina = document.getElementById('infoPagina');
const btnPrevPage = document.getElementById('btnPrevPage');
const btnNextPage = document.getElementById('btnNextPage');

const formSection = document.getElementById('formSection');
const formTitle = document.getElementById('formTitle');
const vueloForm = document.getElementById('vueloForm');
const formErrors = document.getElementById('formErrors');
const btnNuevoVuelo = document.getElementById('btnNuevoVuelo');
const btnCerrarForm = document.getElementById('btnCerrarForm');
const btnCancelarForm = document.getElementById('btnCancelarForm');
const btnGuardar = document.getElementById('btnGuardar');

const filtrosForm = document.getElementById('filtrosForm');
const btnLimpiarFiltros = document.getElementById('btnLimpiarFiltros');

const deleteModal = document.getElementById('deleteModal');
const modalMessage = document.getElementById('modalMessage');
const btnCancelDelete = document.getElementById('btnCancelDelete');
const btnConfirmDelete = document.getElementById('btnConfirmDelete');

function mostrarAlerta(mensaje, tipo = 'success') {
  alertContainer.textContent = mensaje;
  alertContainer.className = `alert alert-${tipo}`;
  alertContainer.classList.remove('hidden');
  setTimeout(() => {
    alertContainer.classList.add('hidden');
  }, 5000);
}

function setLoading(isLoading) {
  loadingSpinner.classList.toggle('hidden', !isLoading);
}

function formatearFecha(fechaStr) {
  const d = new Date(fechaStr);
  if (Number.isNaN(d.getTime())) return fechaStr;
  return d.toLocaleString('es-EC', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function aInputDatetimeLocal(fechaStr) {
  const d = new Date(fechaStr);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function etiquetaEstado(estado) {
  const etiquetas = {
    programado: 'Programado',
    en_vuelo: 'En vuelo',
    aterrizado: 'Aterrizado',
    cancelado: 'Cancelado'
  };
  return etiquetas[estado] || estado;
}

async function cargarEstadisticas() {
  try {
    const stats = await api.obtenerEstadisticas();
    document.getElementById('statTotal').textContent = stats.total_vuelos;
    document.getElementById('statProgramados').textContent = stats.por_estado.programado;
    document.getElementById('statEnVuelo').textContent = stats.por_estado.en_vuelo;
    document.getElementById('statAterrizados').textContent = stats.por_estado.aterrizado;
    document.getElementById('statCancelados').textContent = stats.por_estado.cancelado;
    document.getElementById('statPrecioPromedio').textContent = `$${Number(stats.precio_promedio).toFixed(2)}`;
  } catch (err) {
    console.error('Error al cargar estadísticas:', err);
  }
}

async function cargarVuelos() {
  setLoading(true);
  try {
    const params = {
      origen: document.getElementById('filtroOrigen').value.trim().toUpperCase(),
      destino: document.getElementById('filtroDestino').value.trim().toUpperCase(),
      estado: document.getElementById('filtroEstado').value,
      fecha_inicio: document.getElementById('filtroFechaInicio').value,
      fecha_fin: document.getElementById('filtroFechaFin').value,
      orden: document.getElementById('filtroOrden').value,
      page: state.page,
      limit: LIMIT
    };

    const data = await api.obtenerVuelos(params);
    renderizarTabla(data.vuelos);
    actualizarPaginacion(data.paginacion);
  } catch (err) {
    mostrarAlerta(err.message, 'error');
  } finally {
    setLoading(false);
  }
}

function renderizarTabla(vuelos) {
  vuelosBody.innerHTML = '';

  if (vuelos.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 9;
    td.style.textAlign = 'center';
    td.textContent = 'No se encontraron vuelos con los criterios seleccionados.';
    tr.appendChild(td);
    vuelosBody.appendChild(tr);
    return;
  }

  vuelos.forEach((vuelo) => {
    const tr = document.createElement('tr');

    const tdNum = document.createElement('td');
    const strong = document.createElement('strong');
    strong.textContent = vuelo.numero_vuelo;
    tdNum.appendChild(strong);

    const tdAero = document.createElement('td');
    tdAero.textContent = vuelo.aerolinea;

    const tdRuta = document.createElement('td');
    tdRuta.textContent = `${vuelo.origen} → ${vuelo.destino}`;

    const tdSalida = document.createElement('td');
    tdSalida.textContent = formatearFecha(vuelo.fecha_salida);

    const tdLlegada = document.createElement('td');
    tdLlegada.textContent = formatearFecha(vuelo.fecha_llegada);

    const tdEstado = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge badge-${vuelo.estado}`;
    badge.textContent = etiquetaEstado(vuelo.estado);
    tdEstado.appendChild(badge);

    const tdCap = document.createElement('td');
    tdCap.textContent = `${vuelo.capacidad} pax`;

    const tdPrecio = document.createElement('td');
    tdPrecio.textContent = `$${Number(vuelo.precio_base).toFixed(2)}`;

    const tdAcciones = document.createElement('td');
    tdAcciones.className = 'actions-cell';

    const btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.className = 'btn btn-secondary btn-sm';
    btnEditar.textContent = 'Editar';
    btnEditar.addEventListener('click', () => abrirEdicion(vuelo));

    const btnEliminar = document.createElement('button');
    btnEliminar.type = 'button';
    btnEliminar.className = 'btn btn-danger btn-sm';
    btnEliminar.textContent = 'Eliminar';
    btnEliminar.addEventListener('click', () => abrirModalEliminar(vuelo));

    tdAcciones.append(btnEditar, btnEliminar);

    tr.append(tdNum, tdAero, tdRuta, tdSalida, tdLlegada, tdEstado, tdCap, tdPrecio, tdAcciones);
    vuelosBody.appendChild(tr);
  });
}

function actualizarPaginacion(pag) {
  state.page = pag.page;
  state.totalPages = pag.totalPages;
  totalResultados.textContent = `${pag.total} registro${pag.total === 1 ? '' : 's'}`;
  infoPagina.textContent = `Página ${pag.page} de ${pag.totalPages}`;
  btnPrevPage.disabled = pag.page <= 1;
  btnNextPage.disabled = pag.page >= pag.totalPages;
}

function abrirFormularioNuevo() {
  vueloForm.reset();
  document.getElementById('vueloId').value = '';
  formTitle.textContent = 'Registrar Nuevo Vuelo';
  formErrors.classList.add('hidden');
  formSection.classList.remove('hidden');
  formSection.scrollIntoView({ behavior: 'smooth' });
}

function abrirEdicion(vuelo) {
  document.getElementById('vueloId').value = vuelo.id;
  document.getElementById('numero_vuelo').value = vuelo.numero_vuelo;
  document.getElementById('aerolinea').value = vuelo.aerolinea;
  document.getElementById('origen').value = vuelo.origen;
  document.getElementById('destino').value = vuelo.destino;
  document.getElementById('fecha_salida').value = aInputDatetimeLocal(vuelo.fecha_salida);
  document.getElementById('fecha_llegada').value = aInputDatetimeLocal(vuelo.fecha_llegada);
  document.getElementById('estado').value = vuelo.estado;
  document.getElementById('capacidad').value = vuelo.capacidad;
  document.getElementById('precio_base').value = Number(vuelo.precio_base);

  formTitle.textContent = `Editar Vuelo ${vuelo.numero_vuelo}`;
  formErrors.classList.add('hidden');
  formSection.classList.remove('hidden');
  formSection.scrollIntoView({ behavior: 'smooth' });
}

function cerrarFormulario() {
  formSection.classList.add('hidden');
  vueloForm.reset();
  formErrors.classList.add('hidden');
}

function validarFormularioCliente(datos) {
  const errores = [];

  if (!REGEX_NUMERO_VUELO.test(datos.numero_vuelo)) {
    errores.push('El número de vuelo debe tener formato AA1234 (2 letras y 4 números).');
  }
  if (!datos.aerolinea || datos.aerolinea.length > 60) {
    errores.push('La aerolínea es obligatoria (máximo 60 caracteres).');
  }
  if (!REGEX_IATA.test(datos.origen)) {
    errores.push('El origen debe ser un código IATA de 3 letras.');
  }
  if (!REGEX_IATA.test(datos.destino)) {
    errores.push('El destino debe ser un código IATA de 3 letras.');
  }
  if (datos.origen && datos.destino && datos.origen === datos.destino) {
    errores.push('El destino debe ser distinto al origen.');
  }
  if (!datos.fecha_salida || !datos.fecha_llegada) {
    errores.push('Las fechas de salida y llegada son obligatorias.');
  } else if (new Date(datos.fecha_llegada) <= new Date(datos.fecha_salida)) {
    errores.push('La fecha de llegada debe ser posterior a la fecha de salida.');
  }
  if (!Number.isInteger(datos.capacidad) || datos.capacidad <= 0) {
    errores.push('La capacidad debe ser un número entero mayor a 0.');
  }
  if (Number.isNaN(datos.precio_base) || datos.precio_base < 0) {
    errores.push('El precio base debe ser mayor o igual a 0.');
  }

  return errores;
}

function mostrarErroresFormulario(errores) {
  formErrors.innerHTML = '';
  const ul = document.createElement('ul');
  errores.forEach((msg) => {
    const li = document.createElement('li');
    li.textContent = msg;
    ul.appendChild(li);
  });
  formErrors.appendChild(ul);
  formErrors.classList.remove('hidden');
}

vueloForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formErrors.classList.add('hidden');

  const id = document.getElementById('vueloId').value;
  const datos = {
    numero_vuelo: document.getElementById('numero_vuelo').value.trim().toUpperCase(),
    aerolinea: document.getElementById('aerolinea').value.trim(),
    origen: document.getElementById('origen').value.trim().toUpperCase(),
    destino: document.getElementById('destino').value.trim().toUpperCase(),
    fecha_salida: document.getElementById('fecha_salida').value,
    fecha_llegada: document.getElementById('fecha_llegada').value,
    estado: document.getElementById('estado').value,
    capacidad: Number(document.getElementById('capacidad').value),
    precio_base: Number(document.getElementById('precio_base').value)
  };

  const errores = validarFormularioCliente(datos);
  if (errores.length > 0) {
    mostrarErroresFormulario(errores);
    return;
  }

  btnGuardar.disabled = true;
  try {
    if (id) {
      await api.actualizarVuelo(id, datos);
      mostrarAlerta('Vuelo actualizado correctamente.', 'success');
    } else {
      await api.crearVuelo(datos);
      mostrarAlerta('Vuelo registrado correctamente.', 'success');
    }
    cerrarFormulario();
    await Promise.all([cargarVuelos(), cargarEstadisticas()]);
  } catch (err) {
    if (err.details && Array.isArray(err.details)) {
      mostrarErroresFormulario(err.details);
    } else {
      mostrarErroresFormulario([err.message]);
    }
  } finally {
    btnGuardar.disabled = false;
  }
});

function abrirModalEliminar(vuelo) {
  state.vueloAEliminar = vuelo;
  modalMessage.textContent = `¿Está seguro de eliminar el vuelo ${vuelo.numero_vuelo} (${vuelo.origen} → ${vuelo.destino})?`;
  deleteModal.classList.remove('hidden');
}

function cerrarModalEliminar() {
  state.vueloAEliminar = null;
  deleteModal.classList.add('hidden');
}

btnConfirmDelete.addEventListener('click', async () => {
  if (!state.vueloAEliminar) return;
  btnConfirmDelete.disabled = true;
  try {
    await api.eliminarVuelo(state.vueloAEliminar.id);
    mostrarAlerta(`Vuelo ${state.vueloAEliminar.numero_vuelo} eliminado.`, 'success');
    cerrarModalEliminar();
    await Promise.all([cargarVuelos(), cargarEstadisticas()]);
  } catch (err) {
    mostrarAlerta(err.message, 'error');
    cerrarModalEliminar();
  } finally {
    btnConfirmDelete.disabled = false;
  }
});

btnCancelDelete.addEventListener('click', cerrarModalEliminar);
btnNuevoVuelo.addEventListener('click', abrirFormularioNuevo);
btnCerrarForm.addEventListener('click', cerrarFormulario);
btnCancelarForm.addEventListener('click', cerrarFormulario);

filtrosForm.addEventListener('submit', (e) => {
  e.preventDefault();
  state.page = 1;
  cargarVuelos();
});

btnLimpiarFiltros.addEventListener('click', () => {
  filtrosForm.reset();
  state.page = 1;
  cargarVuelos();
});

btnPrevPage.addEventListener('click', () => {
  if (state.page > 1) {
    state.page -= 1;
    cargarVuelos();
  }
});

btnNextPage.addEventListener('click', () => {
  if (state.page < state.totalPages) {
    state.page += 1;
    cargarVuelos();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  cargarVuelos();
  cargarEstadisticas();
});
