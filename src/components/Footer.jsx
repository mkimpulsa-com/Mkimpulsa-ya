import React from 'react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-black py-12">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="space-y-4">
          <div className="flex items-center space-x-2">
            <span className="font-display font-bold text-xl tracking-tight text-white">
              MK <span className="text-brand-violet">Impulsa</span>
            </span>
          </div>
          <p className="text-brand-text-muted text-sm max-w-xs leading-relaxed">
            Impulsamos tu negocio con tecnología, diseño e inteligencia artificial.
          </p>
        </div>
        
        <div>
          <h4 className="font-bold text-white mb-4">Enlaces rápidos</h4>
          <ul className="space-y-2 text-sm text-brand-text-muted">
            <li><a href="#inicio" className="hover:text-brand-violet transition-colors">Inicio</a></li>
            <li><a href="#servicios" className="hover:text-brand-violet transition-colors">Servicios</a></li>
            <li><a href="#proyectos" className="hover:text-brand-violet transition-colors">Proyectos</a></li>
            <li><a href="#contacto" className="hover:text-brand-violet transition-colors">Contacto</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-bold text-white mb-4">Contacto</h4>
          <ul className="space-y-2 text-sm text-brand-text-muted">
            <li>Buenos Aires, Argentina</li>
            <li>hola@mkimpulsa.com</li>
            <li>+54 9 11 1234-5678</li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-6 mt-12 pt-8 border-t border-white/10 text-center text-sm text-brand-text-muted">
        <p>&copy; {new Date().getFullYear()} MK Impulsa. Todos los derechos reservados.</p>
      </div>
    </footer>
  );
}
