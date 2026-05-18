/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { MapContainer, TileLayer, FeatureGroup, useMap } from 'react-leaflet';
import { EditControl } from 'react-leaflet-draw';
import L from 'leaflet';
import tokml from 'tokml';
import { saveAs } from 'file-saver';
import { 
  Send, 
  Map as MapIcon, 
  Layers, 
  Info, 
  Navigation, 
  MessageCircle, 
  FileText, 
  HelpCircle, 
  Settings,
  Menu,
  X,
  ChevronRight,
  Copy,
  ExternalLink
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Fix Leaflet marker icons
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});
L.Marker.prototype.options.icon = DefaultIcon;

export default function App() {
  const [requirements, setRequirements] = useState('');
  const [drawnItems, setDrawnItems] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [coords, setCoords] = useState({ lat: -40.5989, lng: -73.0808 });
  const [showEmbedInfo, setShowEmbedInfo] = useState(false);
  const featureGroupRef = useRef<L.FeatureGroup>(null);

  const handleCreated = (e: any) => {
    const layer = e.layer;
    if (featureGroupRef.current) {
      featureGroupRef.current.addLayer(layer);
      updateGeoJSON();
    }
  };

  const updateGeoJSON = () => {
    if (featureGroupRef.current) {
      const geoJSON = featureGroupRef.current.toGeoJSON();
      setDrawnItems(geoJSON);
    }
  };

  const downloadKML = () => {
    if (!drawnItems || drawnItems.features.length === 0) {
      alert('Por favor, dibuje un área o punto en el mapa primero.');
      return;
    }
    const kml = tokml(drawnItems);
    const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
    saveAs(blob, 'geodesia_sur_export.kml');
  };

  const sendEmail = () => {
    if (!drawnItems || drawnItems.features.length === 0) {
      alert('Por favor, dibuje un área o punto en el mapa primero.');
      return;
    }
    downloadKML();
    const subject = encodeURIComponent('Consulta GeodesiaSur - Requerimiento de Terreno');
    const body = encodeURIComponent(
      `Hola GeodesiaSur,\n\nHe adjuntado el archivo KML con el área/punto de interés.\n\nRequerimientos:\n${requirements}\n\nSaludos.`
    );
    window.location.href = `mailto:geodesiasurtopografia@gmail.com?subject=${subject}&body=${body}`;
  };

  const copyEmbedCode = () => {
    const currentUrl = process.env.APP_URL || window.location.origin;
    const code = `<iframe src="${currentUrl}" width="100%" height="800px" frameborder="0" allow="geolocation"></iframe>`;
    navigator.clipboard.writeText(code);
    alert('Código de inserción copiado con éxito. Pégalo en Google Sites.');
  };

  const getEmbedCode = () => {
    const currentUrl = process.env.APP_URL || window.location.origin;
    return `<iframe src="${currentUrl}" width="100%" height="800px" frameborder="0" allow="geolocation"></iframe>`;
  };

  return (
    <div className="flex h-full w-full bg-background text-slate-900 font-sans overflow-hidden relative">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 z-[1000] flex items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="bg-blue-700 p-1.5 rounded-lg">
            <MapIcon className="text-white w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter text-blue-900 leading-none">GeodesiaSur</h1>
            <span className="text-[10px] font-bold tracking-[0.2em] text-slate-400 uppercase">Terra Acua</span>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <a href="#" className="text-sm font-bold text-blue-700 border-b-2 border-blue-700 pb-1">Vista de Mapa</a>
          <a href="#" className="text-sm font-bold text-slate-500 hover:text-blue-700 transition-colors">Herramientas</a>
          <a href="#whatsapp-contact" className="text-sm font-bold text-slate-500 hover:text-blue-700 transition-colors">Contacto</a>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowEmbedInfo(true)}
            className="p-2 hover:bg-slate-100 rounded-full transition-colors"
            title="Configuración para Google Sites"
          >
            <Settings className="w-5 h-5 text-slate-600" />
          </button>
          <button className="p-2 hover:bg-slate-100 rounded-full transition-colors md:hidden" onClick={() => setIsSidebarOpen(!isSidebarOpen)}>
            {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 relative mt-16 flex overflow-hidden h-[calc(100%-4rem)]">
        
        {/* Map Section */}
        <section className="flex-1 relative z-0 h-full">
          <MapContainer 
            center={[-40.5989, -73.0808]} 
            zoom={13} 
            className="w-full h-full"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FeatureGroup ref={featureGroupRef}>
              <EditControl
                position="topleft"
                onCreated={handleCreated}
                onEdited={updateGeoJSON}
                onDeleted={updateGeoJSON}
                draw={{
                  rectangle: true,
                  polyline: true,
                  polygon: true,
                  circle: false,
                  circlemarker: false,
                  marker: true,
                }}
              />
            </FeatureGroup>
            <MapEvents setCoords={setCoords} />
          </MapContainer>

          {/* Coordinate Overlay */}
          <div className="absolute bottom-6 left-6 bg-blue-900/90 backdrop-blur-md text-white px-4 py-2 rounded-full text-[10px] md:text-xs font-bold tracking-wider flex items-center gap-2 shadow-2xl z-[500]">
            <Navigation className="w-3 h-3" />
            {coords.lat.toFixed(6)}°S {coords.lng.toFixed(6)}°W • REGIÓN DE LOS LAGOS
          </div>
        </section>

        {/* Sidebar Panel */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.aside 
              initial={{ x: 400 }}
              animate={{ x: 0 }}
              exit={{ x: 400 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="w-full md:w-[400px] bg-white border-l border-slate-200 flex flex-col shadow-2xl z-[1000] absolute right-0 top-0 bottom-0 md:relative h-full"
            >
              <div className="p-6 flex-1 overflow-y-auto space-y-8">
                <header>
                  <div className="flex justify-between items-start">
                    <h2 className="text-2xl font-black text-slate-900 tracking-tight">GeodesiaSur Terra-Acua</h2>
                    <span className="bg-blue-100 text-blue-700 text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest">Live</span>
                  </div>
                  <p className="text-sm text-slate-500 mt-3 leading-relaxed font-medium">
                    Marque el área o punto de interés en el mapa, escriba sus requerimientos y presione <span className="text-blue-700 font-bold italic">Enviar al correo</span>.
                  </p>
                </header>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Requerimientos del Proyecto</label>
                    <textarea 
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      className="w-full h-32 md:h-40 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder:text-slate-300 resize-none"
                      placeholder="Describa los detalles de su solicitud..."
                    />
                  </div>

                  <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-center gap-4">
                    <div className="bg-blue-100 p-2 rounded-xl text-blue-700">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Formatos de Exportación</p>
                      <p className="text-[10px] text-slate-500 font-medium">Soporta archivos KML, KMZ y DXF.</p>
                    </div>
                  </div>

                  <button 
                    onClick={sendEmail}
                    className="w-full py-4 bg-blue-700 hover:bg-blue-800 text-white rounded-2xl font-bold flex items-center justify-center gap-3 shadow-xl shadow-blue-700/20 transition-all active:scale-[0.98] group"
                  >
                    <span>Enviar al correo</span>
                    <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>

                <div className="pt-4 space-y-2">
                  <SidebarLink icon={<Navigation className="w-4 h-4" />} label="Coordenadas" />
                  <SidebarLink icon={<Layers className="w-4 h-4" />} label="Capas de Mapa" />
                  <SidebarLink icon={<Info className="w-4 h-4" />} label="Información del Proyecto" />
                </div>
              </div>

              <footer className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <button className="flex items-center gap-2 text-[11px] font-bold text-slate-400 hover:text-blue-700 transition-colors">
                  <HelpCircle className="w-4 h-4" /> Ayuda
                </button>
                <button 
                  onClick={() => setShowEmbedInfo(true)}
                  className="flex items-center gap-2 text-[11px] font-bold text-slate-400 hover:text-blue-700 transition-colors"
                >
                  <Settings className="w-4 h-4" /> Google Sites
                </button>
              </footer>
            </motion.aside>
          )}
        </AnimatePresence>
      </main>

      {/* WhatsApp Floating Button */}
      <a 
        id="whatsapp-contact"
        href="https://wa.me/56982997625" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-[2000] bg-white px-6 py-4 rounded-full shadow-2xl hover:scale-105 transition-all flex items-center gap-3 group border border-emerald-100"
      >
        <div className="relative">
          <MessageCircle className="text-emerald-600 w-8 h-8" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white animate-pulse"></span>
        </div>
        <div className="hidden sm:flex flex-col">
          <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tighter">Consulta Directa</span>
          <span className="text-sm font-black text-slate-900">Soporte WhatsApp</span>
        </div>
      </a>

      {/* Embed Info Modal */}
      <AnimatePresence>
        {showEmbedInfo && (
          <div className="fixed inset-0 z-[3000] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-6">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black text-slate-900">Configuración para Google Sites</h3>
                  <button onClick={() => setShowEmbedInfo(false)} className="p-2 hover:bg-slate-100 rounded-full">
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                
                <div className="space-y-4">
                  <p className="text-sm text-slate-500">Para insertar esta aplicación en tu página de Google Sites, sigue estos pasos:</p>
                  <ol className="text-sm text-slate-600 space-y-2 list-decimal ml-4">
                    <li>En Google Sites, haz clic en <b>Insertar</b>.</li>
                    <li>Selecciona <b>Insertar código</b>.</li>
                    <li>Pega el siguiente código en la pestaña <b>Insertar código</b>:</li>
                  </ol>
                  
                  <div className="bg-slate-900 rounded-2xl p-4 relative group">
                    <code className="text-blue-400 text-[10px] break-all">
                      {getEmbedCode()}
                    </code>
                    <button 
                      onClick={copyEmbedCode}
                      className="absolute top-2 right-2 p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button 
                    onClick={copyEmbedCode}
                    className="flex-1 py-3 bg-blue-700 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <Copy className="w-4 h-4" /> Copiar Código
                  </button>
                  <button 
                    onClick={() => window.open(window.location.href, '_blank')}
                    className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <ExternalLink className="w-4 h-4" /> Ver Pantalla Completa
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarLink({ icon, label, active = false }: { icon: React.ReactNode, label: string, active?: boolean }) {
  return (
    <button className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all hover:translate-x-1 ${active ? 'bg-blue-50 text-blue-700 font-bold' : 'text-slate-500 hover:bg-slate-50'}`}>
      {icon}
      <span className="text-sm">{label}</span>
    </button>
  );
}

function MapEvents({ setCoords }: { setCoords: (c: { lat: number, lng: number }) => void }) {
  const map = useMap();
  useEffect(() => {
    map.on('mousemove', (e) => {
      setCoords({ lat: e.latlng.lat, lng: e.latlng.lng });
    });
  }, [map, setCoords]);
  return null;
}

function EditNoteIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}
