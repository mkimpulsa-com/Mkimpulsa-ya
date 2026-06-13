import React from 'react';
import { motion } from 'framer-motion';
import { 
  Globe, Cpu, Smartphone, Bot, MessageSquareText, 
  BarChart3, ShoppingBag, Palette, ArrowRight 
} from 'lucide-react';

export default function Services({ onConsult }) {
  const servicesList = [
    {
      icon: Globe,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "hover:border-blue-500/30",
      title: "Páginas Web Profesionales",
      description: "Sitios web rápidos, estéticos y totalmente optimizados para buscadores y móviles. Ideales para tu marca personal o corporativa."
    },
    {
      icon: Cpu,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      border: "hover:border-purple-500/30",
      title: "Sistemas a Medida",
      description: "Desarrollamos soluciones de software específicas para automatizar o centralizar los procesos operativos de tu empresa."
    },
    {
      icon: Smartphone,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "hover:border-emerald-500/30",
      title: "Apps Interactivas",
      description: "Aplicaciones web y móviles dinámicas enfocadas en brindar una experiencia de usuario única, fluida y de alto rendimiento."
    },
    {
      icon: Bot,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
      border: "hover:border-violet-500/30",
      title: "Automatización con IA",
      description: "Conectamos herramientas, bases de datos y APIs con modelos de inteligencia artificial para ahorrar horas de trabajo operativo."
    },
    {
      icon: MessageSquareText,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
      border: "hover:border-cyan-500/30",
      title: "Chatbots para WhatsApp",
      description: "Bots con IA capaces de responder consultas recurrentes de clientes, agendar citas y vender de forma autónoma las 24 horas."
    },
    {
      icon: BarChart3,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
      border: "hover:border-orange-500/30",
      title: "Paneles Administrativos",
      description: "CRMs, ERPs y dashboards interactivos para que visualices métricas críticas y gestiones clientes, stock o facturación fácilmente."
    },
    {
      icon: ShoppingBag,
      color: "text-pink-500",
      bg: "bg-pink-500/10",
      border: "hover:border-pink-500/30",
      title: "Tiendas Online",
      description: "E-commerce listos para vender con carritos de compra integrados, pasarelas de pago y diseño moderno optimizado para conversión."
    },
    {
      icon: Palette,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      border: "hover:border-amber-500/30",
      title: "Diseño de Marca y Contenido",
      description: "Desarrollo de identidad corporativa, manuales de marca, logotipos y plantillas digitales premium para redes sociales."
    }
  ];

  return (
    <section id="servicios" className="py-24 relative bg-black/40">
      
      {/* Background decorations */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-electric/5 rounded-full filter blur-[150px] pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <span className="text-xs font-semibold text-brand-cyan tracking-wider uppercase bg-brand-cyan/10 border border-brand-cyan/20 px-3 py-1 rounded-full">
            Servicios Tecnológicos
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight">
            ¿Qué podemos construir para tu negocio?
          </h2>
          <p className="text-brand-text-muted text-base">
            Combinamos diseño premium con el poder de la inteligencia artificial para crear productos digitales que escalen tus ventas.
          </p>
        </div>

        {/* Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {servicesList.map((service, index) => {
            const IconComponent = service.icon;
            return (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.05 }}
                className={`glass-card p-6 flex flex-col justify-between h-full group ${service.border}`}
              >
                <div className="space-y-4">
                  {/* Icon Container */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${service.bg} group-hover:scale-110 transition-transform duration-300`}>
                    <IconComponent className={`w-6 h-6 ${service.color}`} />
                  </div>

                  {/* Text Details */}
                  <div className="text-left space-y-2">
                    <h3 className="font-display font-bold text-lg text-white group-hover:text-brand-violet transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-sm text-brand-text-muted leading-relaxed">
                      {service.description}
                    </p>
                  </div>
                </div>

                {/* Consult button */}
                <div className="pt-6 text-left">
                  <button
                    onClick={() => onConsult(service.title)}
                    className="inline-flex items-center space-x-1 text-sm font-semibold text-brand-violet hover:text-white group-hover:translate-x-1.5 transition-all duration-300"
                  >
                    <span>Consultar</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
