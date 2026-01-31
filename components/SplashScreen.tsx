
import React, { useEffect, useState } from 'react';

export const SplashScreen: React.FC<{ onFinish: () => void }> = ({ onFinish }) => {
  const [startExit, setStartExit] = useState(false);

  useEffect(() => {
    // Duração total da splash antes de iniciar a saída
    const timer = setTimeout(() => {
      setStartExit(true);
      setTimeout(onFinish, 800); // Tempo para a animação de fade-out
    }, 4500);

    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className={`fixed inset-0 z-[9999] bg-slate-950 flex flex-col items-center justify-center overflow-hidden transition-all duration-1000 ease-in-out ${startExit ? 'opacity-0 scale-110' : 'opacity-100 scale-100'}`}>
      
      {/* Background Subtle Glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-[0.05]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-brand blur-[180px] rounded-full"></div>
      </div>

      {/* Road and Truck Animation Container */}
      <div className="relative w-full h-64 flex flex-col items-center justify-center mb-10">
        
        {/* Truck Body - Vibração e Balanço mais suave */}
        <div className="relative z-10 animate-truck-motion">
          <div className="text-7xl md:text-9xl filter drop-shadow-2xl">
            <span className="inline-block transform -scale-x-100">🚛</span>
          </div>
          
          {/* Shadow beneath truck - Pulsa com o balanço */}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-[70%] h-3 bg-black/60 blur-lg rounded-full -z-10 animate-shadow-pulse"></div>
        </div>

        {/* Moving Road - Velocidade reduzida conforme solicitado */}
        <div className="relative w-72 md:w-96 h-4 mt-2 bg-slate-900 rounded-full border-b-2 border-slate-800 overflow-hidden shadow-inner">
          {/* Faixas da Estrada com Movimento Infinito mais lento */}
          <div className="absolute inset-0 flex animate-road-loop">
             {[...Array(20)].map((_, i) => (
               <div key={i} className="flex-shrink-0 w-10 h-1 bg-slate-700/50 my-auto mx-6 rounded-full"></div>
             ))}
          </div>
        </div>
        
        {/* Partículas de velocidade (Vento) - Ajustado para ser menos frenético */}
        <div className="absolute inset-0 pointer-events-none">
           {[...Array(6)].map((_, i) => (
             <div 
               key={i} 
               className="absolute h-[1px] bg-white/10 rounded-full animate-wind-flow"
               style={{
                 width: `${Math.random() * 40 + 20}px`,
                 top: `${Math.random() * 60 + 20}%`,
                 left: '110%',
                 animationDelay: `${Math.random() * 2}s`,
                 animationDuration: `${Math.random() * 1.5 + 1}s`
               }}
             ></div>
           ))}
        </div>
      </div>

      {/* Main Branding */}
      <div className="text-center z-10 px-6">
        <div className="overflow-hidden mb-6">
          <h1 className="text-white text-5xl md:text-7xl font-black uppercase tracking-[0.25em] animate-text-reveal">
            <span className="opacity-90">FROTA </span>
            <span className="text-brand">CONTREL</span>
          </h1>
        </div>
        
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-4 opacity-0 animate-fade-in-up" style={{ animationDelay: '0.8s', animationFillMode: 'forwards' }}>
             <div className="h-[1px] w-6 md:w-12 bg-slate-800"></div>
             <p className="text-slate-500 text-[8px] md:text-xs font-black uppercase tracking-[0.4em] opacity-80 whitespace-nowrap">
               Tecnologia em Gestão de Ativos
             </p>
             <div className="h-[1px] w-6 md:w-12 bg-slate-800"></div>
          </div>

          {/* Loading Indicator Progress Bar */}
          <div className="relative w-48 md:w-64 h-1.5 bg-slate-900 rounded-full overflow-hidden mt-2 shadow-inner">
            <div className="absolute top-0 left-0 h-full bg-brand rounded-full animate-loading-progress"></div>
          </div>
          
          <div className="flex items-center gap-2 mt-2 opacity-0 animate-fade-in" style={{ animationDelay: '1.2s', animationFillMode: 'forwards' }}>
             <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
             <span className="text-[7px] md:text-[9px] font-bold text-slate-500 uppercase tracking-widest">Iniciando Sistemas de Monitoramento</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes truck-motion {
          0%, 100% { transform: translateY(0) rotate(0); }
          25% { transform: translateY(-3px) rotate(-1deg); }
          50% { transform: translateY(0) rotate(0.5deg); }
          75% { transform: translateY(-2px) rotate(-0.5deg); }
        }
        
        @keyframes shadow-pulse {
          0%, 100% { transform: translateX(-50%) scaleX(1); opacity: 0.6; }
          50% { transform: translateX(-50%) scaleX(0.85); opacity: 0.4; }
        }

        @keyframes road-loop {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @keyframes wind-flow {
          from { left: 110%; opacity: 0; }
          50% { opacity: 1; }
          to { left: -10%; opacity: 0; }
        }

        @keyframes text-reveal {
          from { transform: translateY(100%); }
          to { transform: translateY(0); }
        }

        @keyframes loading-progress {
          0% { width: 0%; }
          30% { width: 25%; }
          60% { width: 70%; }
          90% { width: 95%; }
          100% { width: 100%; }
        }

        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .animate-truck-motion {
          /* Velocidade reduzida de 0.15s para 0.45s para balanço mais natural */
          animation: truck-motion 0.45s ease-in-out infinite;
        }

        .animate-shadow-pulse {
          animation: shadow-pulse 0.45s ease-in-out infinite;
        }

        .animate-road-loop {
          /* Velocidade da rua reduzida de 0.4s para 1.5s para não causar tontura */
          animation: road-loop 1.5s linear infinite;
        }

        .animate-text-reveal {
          animation: text-reveal 1s cubic-bezier(0.77, 0, 0.175, 1) forwards;
        }

        .animate-loading-progress {
          animation: loading-progress 4.2s cubic-bezier(0.65, 0, 0.35, 1) forwards;
        }

        .animate-fade-in-up {
          animation: fade-in-up 1s ease-out forwards;
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
