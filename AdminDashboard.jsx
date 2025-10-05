import React, { useState, useEffect } from 'react';
import './dashboard.css';
import StatCard from './StatCard';
import { FaUser, FaIdCard, FaDoorOpen } from 'react-icons/fa';
import Personas from '../modulos/administracion/personas/Personas';
import TarjetasRegistradas from '../modulos/accesos/TarjetasRegistradas';
import AccesosHistorial from '../modulos/reportes/AccesosHistorial';
import TarjetasHistorial from '../modulos/reportes/TarjetasHistorial';
import Usuarios from '../modulos/administracion/Usuarios';
import RegistroTarjeta from '../modulos/accesos/RegistroTarjeta';
import TipoMovimiento from '../modulos/registro/TipoMovimiento';
import TipoRegistro from '../modulos/registro/TipoRegistro';
import PerfilPersona from '../modulos/enrolar/PerfilPersona';
import Enrolar from '../modulos/enrolar/Enrolar';
import BitacoraViewer from '../modulos/administracion/BitacoraViewer';
import ReportesIngresos from '../modulos/reportes/ReportesIngresos';
import Permisos from '../modulos/administracion/Permisos';
import Roles from '../modulos/administracion/Roles';
import TopNav from '../ui/TopNav';
import RegistrarPersonaEmergencia from '../modulos/registro/RegistrarPersonaEmergencia';

export default function AdminDashboard({ usuario, onLogout }) {
  const [view, setView] = useState('dashboard'); // views include new module names
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showEmergModal, setShowEmergModal] = useState(false);

  // Estados para reportes
  const [resultadosAccesos, setResultadosAccesos] = useState([]);
  const [filtrosAccesos, setFiltrosAccesos] = useState({});

  const [resultadosTarjetas, setResultadosTarjetas] = useState([]);
  const [filtrosTarjetas, setFiltrosTarjetas] = useState({});

  // Helpers
  const buildQuery = (obj) => {
    const params = new URLSearchParams();
    Object.keys(obj || {}).forEach(k => {
      const v = obj[k];
      if (v !== undefined && v !== null && String(v).trim() !== '') params.append(k, v);
    });
    return params.toString();
  };

  // Dashboard stats
  const [stats, setStats] = useState({ personas: 0, tarjetas: 0, accesos: 0 });
  const [ultimosAccesos, setUltimosAccesos] = useState([]);
  const [ultimosTarjetas, setUltimosTarjetas] = useState([]);
  const [loadingStats, setLoadingStats] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      setLoadingStats(true);
      try {
        const mRes = await fetch('/api/metrics', { credentials: 'include' });
        const metrics = await mRes.json();
        setStats({ personas: metrics.personas || 0, tarjetas: metrics.tarjetas || 0, accesos: metrics.accesos || 0 });
        // Peticiones para últimos elementos (limitadas por el backend a lo seguro)
        const [tRes, aRes] = await Promise.all([
          fetch('/api/tarjetas', { credentials: 'include' }),
          fetch('/api/reportes/accesos_historial', { credentials: 'include' })
        ]);
        const [tJson, aJson] = await Promise.all([tRes.json(), aRes.json()]);
        setUltimosAccesos(Array.isArray(aJson) ? (aJson.slice(0, 8)) : []);
        setUltimosTarjetas(Array.isArray(tJson) ? (tJson.slice(0, 8)) : []);
      } catch (err) {
        setStats({ personas: 0, tarjetas: 0, accesos: 0 });
        setUltimosAccesos([]);
      } finally {
        setLoadingStats(false);
      }
    };
    fetchStats();
  }, []);

  // Fetch reportes
  const fetchAccesos = async (filtros = {}) => {
    setFiltrosAccesos(filtros);
    const q = buildQuery(filtros);
    const url = `/api/reportes/accesos_historial${q ? `?${q}` : ''}`;
    try {
      const res = await fetch(url, { credentials: 'include' });
      const data = await res.json();
      setResultadosAccesos(data || []);
    } catch (err) {
      setResultadosAccesos([]);
    }
  };

  const fetchTarjetas = async (filtros = {}) => {
    setFiltrosTarjetas(filtros);
    const q = buildQuery(filtros);
    const url = `/api/reportes/tarjetas_historial${q ? `?${q}` : ''}`;
    try {
      const res = await fetch(url, { credentials: 'include' });
      const data = await res.json();
      setResultadosTarjetas(data || []);
    } catch (err) {
      setResultadosTarjetas([]);
    }
  };

  // Export helpers (open new tab to backend endpoints that produce files)
  const exportAccesosExcel = (filtros = {}) => {
    const q = buildQuery(filtros);
    // Nota: la ruta backend disponible es /exportar_excel_tarjetas (contiene historial_accesos según implementacion)
    window.open(`/exportar_excel_tarjetas?${q}`, '_blank');
  };

  const exportAccesosPDF = (filtros = {}) => {
    const q = buildQuery(filtros);
    // Ruta para reporte PDF de accesos detallado
    window.open(`/reporte_accesos_personal?${q}`, '_blank');
  };

  const exportTarjetasExcel = (filtros = {}) => {
    const q = buildQuery(filtros);
    window.open(`/exportar_excel_tarjetas?${q}`, '_blank');
  };

  const exportTarjetasPDF = (filtros = {}) => {
    const q = buildQuery(filtros);
    window.open(`/reporte_tarjetas?${q}`, '_blank');
  };

  let content = null;
  if (view === 'personas') content = <Personas onGoHome={() => setView('dashboard')} />;
  else if (view === 'usuarios') content = <Usuarios onGoHome={() => setView('dashboard')} />;
  else if (view === 'tarjetas') content = <TarjetasRegistradas onGoHome={() => setView('dashboard')} />;
  else if (view === 'enrolar') content = <Enrolar onGoHome={() => setView('dashboard')} />;
  else if (view === 'registro_tarjeta') content = <RegistroTarjeta onGoHome={() => setView('dashboard')} />;
  else if (view === 'tipo_movimiento') content = <TipoMovimiento onGoHome={() => setView('dashboard')} />;
  else if (view === 'tipo_registro') content = <TipoRegistro onGoHome={() => setView('dashboard')} />;
  else if (view === 'perfil_persona') content = <PerfilPersona onGoHome={() => setView('dashboard')} />;
  else if (view === 'bitacora') content = <BitacoraViewer onGoHome={() => setView('dashboard')} />;
  else if (view === 'reportes_ingresos') content = <ReportesIngresos onGoHome={() => setView('dashboard')} />;
  else if (view === 'permisos') content = <Permisos onGoHome={() => setView('dashboard')} />;
  else if (view === 'roles') content = <Roles onGoHome={() => setView('dashboard')} />;
  else if (view === 'accesos_historial') content = (
    <AccesosHistorial
      onVolver={() => setView('dashboard')}
      onFiltrar={fetchAccesos}
      resultados={resultadosAccesos}
      filtros={filtrosAccesos}
      onExportExcel={() => exportAccesosExcel(filtrosAccesos)}
      onExportPDF={() => exportAccesosPDF(filtrosAccesos)}
    />
  );
  else if (view === 'tarjetas_historial') content = (
    <TarjetasHistorial
      onVolver={() => setView('dashboard')}
      onFiltrar={fetchTarjetas}
      resultados={resultadosTarjetas}
      filtros={filtrosTarjetas}
      onExportExcel={() => exportTarjetasExcel(filtrosTarjetas)}
      onExportPDF={() => exportTarjetasPDF(filtrosTarjetas)}
    />
  );
  else {
    const todayStr = new Date().toLocaleDateString();
    content = (
      <div className="dashboard-page">
        <div className="dashboard-container container">
          <div className="dashboard-header">
            <div>
              <h2>Bienvenido, {usuario} 👋</h2>
              <div className="dashboard-subtitle">Hoy: {todayStr}</div>
            </div>
            {/*<div>
              <button className="btn btn-outline-secondary me-2" onClick={() => { setView('personas'); }}>
                👤 Personas
              </button>
              <button className="btn btn-outline-secondary me-2" onClick={() => { setView('tarjetas'); }}>
                🔐 Tarjetas
              </button>
              <button className="btn btn-danger" onClick={onLogout}>🚪 Cerrar sesión</button>
            </div>*/}
          </div>

        <div className="row mb-4">
          <div className="col-md-4">
            <StatCard title="Personas" value={loadingStats ? '...' : stats.personas} color="primary" onClick={() => setView('personas')} icon={<FaUser size={28} />} />
          </div>
          <div className="col-md-4">
            <StatCard title="Tarjetas" value={loadingStats ? '...' : stats.tarjetas} color="success" onClick={() => setView('tarjetas')} icon={<FaIdCard size={28} />} />
          </div>
          <div className="col-md-4">
            <StatCard title="Accesos" value={loadingStats ? '...' : stats.accesos} color="warning" onClick={() => { setView('accesos_historial'); fetchAccesos({}); }} icon={<FaDoorOpen size={28} />} />
          </div>
        </div>

        <div className="row">
          <div className="col-md-8">
            <div className="card mb-3">
              <div className="card-header">Últimos accesos</div>
              <div className="card-body">
                {ultimosAccesos.length === 0 ? (
                  <p className="text-muted">No hay registros recientes.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table table-sm">
                      <thead>
                        <tr>
                          <th>Fecha</th>
                          <th>Acción</th>
                          <th>Usuario</th>
                          <th>Tarjeta</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ultimosAccesos.map((r, idx) => (
                          <tr key={idx}>
                            <td>{r.fecha_hora || r.fecha || '-'}</td>
                            <td>{r.accion || r.tipo || '-'}</td>
                            <td>{r.usuario_responsable || r.responsable || '-'}</td>
                            <td>{r.tarjeta || r.uid || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-md-4">
            <div className="card mb-3">
              <div className="card-header">Últimas tarjetas</div>
              <div className="card-body">
                {ultimosTarjetas.length === 0 ? (
                  <p className="text-muted">No hay tarjetas registradas.</p>
                ) : (
                  <div className="list-group list-group-flush">
                    {ultimosTarjetas.map((t, i) => (
                      <div className="list-group-item" key={i}>
                        <div className="fw-bold">{t.nombre_completo || t.nombre || '—'}</div>
                        <small className="text-muted">{t.uid || t.codigo || '-'}</small>
                      </div>
                    ))}
                  </div>
                )}
                <div className="d-grid mt-3">
                  <button className="btn btn-primary" onClick={() => { setView('tarjetas_historial'); fetchTarjetas({}); }}>
                    Ver historial completo
                  </button>
                </div>
              </div>
            </div>
          </div>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div className="app-shell d-flex flex-column">
      <TopNav usuario={usuario} onLogout={onLogout} onNavigate={(v) => {
        if (v === 'registro_persona_emergencia') setShowEmergModal(true);
        else setView(v);
      }} />
      <div className="app-main p-3 flex-grow-1 container mt-3">
        {showEmergModal && <RegistrarPersonaEmergencia onClose={() => setShowEmergModal(false)} onSaved={() => { setShowEmergModal(false); setView('personas'); }} />}
        {content}
      </div>
    </div>
  );
}
