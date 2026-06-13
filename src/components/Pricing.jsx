import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, ArrowRight } from 'lucide-react';

export default function Pricing({ onConsult }) {
  const plans = [
    {
      name: "Plan Inicial",
      description: "Ideal para emprendedores y marcas personales que necesitan presencia online.",
      features: [
        "Diseño web responsivo (One Page)",
        "Formulario de contacto",
        "Integración básica de WhatsApp",
        "Optimización SEO básica",
        "Alojamiento y dominio por 1 año"
      ]
    },
    {
      name: "Plan Profesional",
      description: "Perfecto para negocios que buscan captar clientes y mostrar servicios en detalle.",
      popular: true,
      features: [
        "Sitio web multi-página",
        "Diseño UI/UX premium personalizado",
        "Blog o sección autoadministrable",
        "Chatbot de WhatsApp básico",
        "Integración con Google Analytics",
        "Optimización de velocidad avanzada"
      ]
    },
    {
      name: "Plan Empresa",
      description: "Para empresas que necesitan sistemas a medida, automatización y escalar operaciones.",
      features: [
        "Sistemas web o Apps a medida",
        "Automatización completa con IA",
        "Paneles administrativos (CRM/ERP)",
        "E-commerce avanzado",
        "Soporte prioritario 24/7",
        "Consultoría estratégica continua"
      ]
    }
  ];

  return (
    <section id="planes" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl md:text-5xl leading-tight">
            Planes a tu medida
          </h2>
          <p className="text-brand-text-muted text-base">
            Los precios se ajustan según el tipo de proyecto y las necesidades del cliente. Consultanos para armar un presupuesto personalizado.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative flex flex-col p-8 rounded-3xl ${
                plan.popular 
                  ? 'glass-premium border-brand-violet/50 shadow-2xl shadow-brand-violet/10 scale-100 md:scale-105 z-10' 
                  : 'glass-card border-white/10'
              }`}
            >
              {plan.popular && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-brand-electric to-brand-violet text-white text-xs font-bold uppercase tracking-wider py-1 px-4 rounded-full">
                  Más Elegido
                </div>
              )}
              
              <div className="mb-8">
                <h3 className="font-display font-bold text-2xl text-white mb-2">{plan.name}</h3>
                <p className="text-brand-text-muted text-sm leading-relaxed min-h-[60px]">
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-4 mb-8 flex-1">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start space-x-3">
                    <CheckCircle2 size={18} className="text-brand-violet shrink-0 mt-0.5" />
                    <span className="text-sm text-gray-300">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => onConsult(`Consultar sobre ${plan.name}`)}
                className={`w-full py-4 rounded-xl flex items-center justify-center space-x-2 font-bold transition-all duration-300 ${
                  plan.popular
                    ? 'bg-gradient-to-r from-brand-electric to-brand-violet text-white hover:shadow-lg hover:shadow-brand-violet/20 hover:scale-[1.02]'
                    : 'bg-white/5 text-white hover:bg-brand-violet/20 hover:border-brand-violet/50 border border-transparent'
                }`}
              >
                <span>Consultar Plan</span>
                <ArrowRight size={18} />
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
