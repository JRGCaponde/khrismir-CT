
import React, { useContext, useState, useEffect, useRef } from 'react';
import { AppContext } from '../App';
import { Product, Order, UserRole } from '../types';

const Catalog: React.FC = () => {
  const context = useContext(AppContext);
  const company = context?.company;
  const [showCheckout, setShowCheckout] = useState(false);
  const [selectedCoords, setSelectedCoords] = useState<[number, number] | null>(null);
  const [isOrdering, setIsOrdering] = useState(false);
  const [animatingId, setAnimatingId] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const cartTotal = context?.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0) || 0;

  useEffect(() => {
    if (showCheckout && mapRef.current && !leafletMapRef.current) {
      const L = (window as any).L;
      if (L) {
        // Coordenadas aproximadas do Lubango: -14.9172, 13.4925
        const initialPos: [number, number] = [-14.9172, 13.4925]; 
        const map = L.map(mapRef.current).setView(initialPos, 14);
        
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© OpenStreetMap contributors'
        }).addTo(map);

        const marker = L.marker(initialPos, { draggable: true }).addTo(map);
        markerRef.current = marker;
        setSelectedCoords(initialPos);

        marker.on('dragend', (e: any) => {
          const latLng = e.target.getLatLng();
          setSelectedCoords([latLng.lat, latLng.lng]);
        });

        map.on('click', (e: any) => {
          marker.setLatLng(e.latlng);
          setSelectedCoords([e.latlng.lat, e.latlng.lng]);
        });

        // Ensure tiles are loaded correctly in modal
        setTimeout(() => {
          map.invalidateSize();
        }, 300);

        leafletMapRef.current = map;
      }
    }
    
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [showCheckout]);

  const handleLocateMe = () => {
    if (navigator.geolocation && leafletMapRef.current && markerRef.current) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const newPos: [number, number] = [latitude, longitude];
          leafletMapRef.current.setView(newPos, 16);
          markerRef.current.setLatLng(newPos);
          setSelectedCoords(newPos);
        },
        (error) => {
          alert("Não foi possível obter a sua localização. Por favor, selecione manualmente no mapa.");
          console.error(error);
        }
      );
    } else {
      alert("Geolocalização não é suportada pelo seu navegador.");
    }
  };

  const handleAddToCart = (product: Product) => {
    context?.addToCart(product, 1);
    setAnimatingId(product.id);
    setTimeout(() => setAnimatingId(null), 600);
  };

  const handlePreOrder = () => {
    if (!context || context.cart.length === 0) return;
    setIsOrdering(true);

    const newOrder: Order = {
      id: `PRE-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      customerId: context.user?.id || 'anon',
      customerName: context.user?.name || 'Cliente',
      items: [...context.cart],
      total: cartTotal,
      status: 'pending',
      type: 'preorder',
      createdAt: new Date().toISOString(),
      deliveryLocation: selectedCoords ? { lat: selectedCoords[0], lng: selectedCoords[1], address: 'Lubango - Local Pinado' } : undefined
    };

    setTimeout(() => {
      context.addOrder(newOrder);
      context.clearCart();
      setIsOrdering(false);
      setShowCheckout(false);
      alert('Reserva recebida pela Khrismir! Entraremos em contacto para confirmação de entrega no Lubango.');
    }, 1500);
  };

  return (
    <div className="relative">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 uppercase tracking-tight">Khrismir Mercado Fresco</h1>
          <p className="text-slate-500">O melhor peixe do Lubango, Huíla</p>
        </div>
        
        {context?.user?.role === UserRole.CUSTOMER && (
          <button 
            onClick={() => setShowCheckout(true)}
            className="relative p-3 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {context.cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 text-white text-[10px] flex items-center justify-center rounded-full font-bold">
                {context.cart.length}
              </span>
            )}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {context?.products.map(product => (
          <div key={product.id} className={`bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-xl transition group flex flex-col ${animatingId === product.id ? 'animate-add-feedback ring-2 ring-emerald-400 border-emerald-400' : ''}`}>
            <div className="h-48 overflow-hidden relative">
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition duration-500" />
              {animatingId === product.id && (
                <div className="absolute inset-0 bg-emerald-500/40 flex items-center justify-center added-overlay">
                  <div className="bg-white rounded-full p-2 shadow-lg scale-125">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              )}
              <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-blue-600 shadow-sm">
                {company?.currency} {product.price.toFixed(2)} / {product.unit === 'unit' ? 'unid' : 'kg'}
              </div>
            </div>
            <div className="p-5 flex-grow flex flex-col">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-slate-800 text-lg">{product.name}</h3>
                <span className="text-[10px] bg-slate-100 px-2 py-1 rounded-full text-slate-500 uppercase font-semibold">
                  {product.category}
                </span>
              </div>
              <p className="text-slate-500 text-sm mb-4 line-clamp-2">{product.description}</p>
              
              <div className="flex items-center justify-between mt-auto">
                <div className="text-xs text-slate-400 font-medium">
                  Estoque: <span className={product.stock < (company?.stockThreshold || 10) ? 'text-orange-500 font-bold' : ''}>{product.stock} {product.unit === 'kg' ? 'kg' : 'unid'}</span>
                </div>
                {context?.user?.role === UserRole.CUSTOMER && (
                  <button 
                    onClick={() => handleAddToCart(product)}
                    disabled={product.stock <= 0}
                    className={`px-4 py-2 rounded-lg text-sm font-bold transition active:scale-90 ${
                      product.stock <= 0 
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white shadow-sm'
                    }`}
                  >
                    {product.stock <= 0 ? 'Esgotado' : 'Reservar'}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showCheckout && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-blue-600 text-white shrink-0">
              <div className="flex items-center space-x-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <h2 className="text-xl font-bold">Finalizar Reserva e Entrega</h2>
              </div>
              <button onClick={() => setShowCheckout(false)} className="hover:rotate-90 transition duration-200">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-y-auto">
              {/* Delivery Section */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-800 flex items-center space-x-2">
                    <span>Local de Entrega (Lubango)</span>
                  </h3>
                  <button 
                    onClick={handleLocateMe}
                    className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1 bg-blue-50 px-3 py-1.5 rounded-lg transition"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    <span>Localizar-me</span>
                  </button>
                </div>
                
                <p className="text-xs text-slate-500">Mova o marcador ou clique no mapa para definir o local de entrega na Huíla.</p>
                
                <div className="relative">
                  <div ref={mapRef} className="rounded-2xl overflow-hidden border border-slate-200 shadow-inner h-[350px] z-0"></div>
                  {selectedCoords && (
                    <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md p-3 rounded-xl border border-white/50 shadow-lg text-[10px] font-bold text-slate-700 flex items-center space-x-2 z-[400]">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                      <span>LOCALIZADO: {selectedCoords[0].toFixed(5)}, {selectedCoords[1].toFixed(5)}</span>
                    </div>
                  )}
                </div>
                
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                  <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Nota para o estafeta</p>
                  <input 
                    type="text" 
                    placeholder="Ex: Perto do Largo da Independência, portão azul..."
                    className="w-full bg-transparent border-b border-slate-200 py-2 text-sm outline-none focus:border-blue-500 transition"
                  />
                </div>
              </div>

              {/* Order Summary Section */}
              <div className="flex flex-col h-full">
                <h3 className="font-bold text-slate-800 mb-4">Resumo da Reserva</h3>
                <div className="flex-grow space-y-3 overflow-y-auto min-h-[150px] mb-4 pr-2">
                  {context?.cart.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-2 py-8">
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <p className="text-sm">O seu carrinho está vazio.</p>
                    </div>
                  ) : (
                    context?.cart.map(item => (
                      <div key={item.productId} className="flex justify-between text-sm items-center py-3 border-b border-slate-50 last:border-0 hover:bg-slate-50 px-2 rounded-lg transition">
                        <div className="flex flex-col">
                          <span className="text-slate-800 font-bold">{item.name}</span>
                          <span className="text-slate-400 text-[10px]">Qtd: {item.quantity} × {company?.currency} {item.price.toFixed(2)}</span>
                        </div>
                        <span className="font-bold text-slate-900">{company?.currency} {(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-slate-900 text-white rounded-2xl p-6 mt-auto shadow-xl">
                  <div className="space-y-2 mb-6">
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>Subtotal</span>
                      <span>{company?.currency} {cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs text-slate-400">
                      <span>Taxa de Entrega (Lubango)</span>
                      <span className="text-emerald-400 font-bold">GRÁTIS</span>
                    </div>
                    <div className="border-t border-white/10 pt-4 flex justify-between items-center">
                      <span className="text-lg font-bold">Total Final</span>
                      <span className="text-2xl font-black text-blue-400">{company?.currency} {cartTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <button 
                    disabled={isOrdering || context?.cart.length === 0 || !selectedCoords}
                    onClick={handlePreOrder}
                    className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-all shadow-lg active:scale-95 disabled:bg-slate-700 disabled:text-slate-500 disabled:scale-100 flex items-center justify-center space-x-2"
                  >
                    {isOrdering ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Processando Reserva...</span>
                      </>
                    ) : (
                      <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span>Confirmar Reserva Fresca</span>
                      </>
                    )}
                  </button>
                  <p className="text-[8px] text-center text-slate-500 mt-4 uppercase tracking-[0.2em] font-bold">Garantia de Frescura Khrismir • Lubango</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Catalog;
