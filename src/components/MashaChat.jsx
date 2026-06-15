import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, X, MessageSquare, Sparkles, SendHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MashaChat({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'masha',
      text: 'Hola, soy Masha 🤖✨ Estoy acá para ayudarte a encontrar la mejor solución digital para tu negocio. ¿Qué tipo de proyecto tenés en mente?',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const quickSuggestions = [
    "Quiero una Página Web",
    "Automatización con IA",
    "Desarrollar App o Sistema",
    "Precios e Info"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen, isTyping]);

  const simulateMashaReply = (userMsg) => {
    setIsTyping(true);
    setTimeout(() => {
      let replyText = "";
      const textLower = userMsg.toLowerCase();

      if (textLower.includes('web') || textLower.includes('página') || textLower.includes('pagina')) {
        replyText = "¡Excelente elección! 🌐 En MK Impulsa diseñamos páginas web profesionales a medida y totalmente optimizadas. ¿Querés que sea una web institucional, una tienda online o un panel autoadministrable? Podés dejar tus datos en el formulario de abajo y te asesoramos.";
      } else if (textLower.includes('ia') || textLower.includes('automatiz') || textLower.includes('bot')) {
        replyText = "¡La inteligencia artificial es nuestro fuerte! 🤖 Automatizamos flujos de trabajo, creamos bots de atención para WhatsApp las 24 horas y conectamos tus bases de datos con asistentes inteligentes para optimizar tus tiempos. ¡El futuro es hoy!";
      } else if (textLower.includes('app') || textLower.includes('sistem') || textLower.includes('desarroll')) {
        replyText = "Desarrollamos sistemas administrativos a medida, aplicaciones interactivas y paneles de gestión (CRM/ERP). Contame, ¿qué procesos de tu negocio te gustaría digitalizar o centralizar? 💻";
      } else if (textLower.includes('precio') || textLower.includes('plan') || textLower.includes('costo')) {
        replyText = "Nuestros presupuestos se adaptan al 100% a las necesidades y tamaño de tu proyecto. En la sección 'Planes' podés ver las bases (Plan Inicial, Profesional y Empresa). ¿Querés que te preparemos una cotización formal? Escribinos en la sección de Contacto. 📝";
      } else {
        replyText = "¡Me encanta tu consulta! En MK Impulsa cubrimos todo el abanico digital: diseño web, desarrollo de software, automatizaciones y asesoría de IA. Decime, ¿te gustaría que coordinemos una videollamada para charlar en detalle sobre tu negocio? 📲✨";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: prev.length + 1,
          sender: 'masha',
          text: replyText,
          timestamp: new Date()
        }
      ]);
      setIsTyping(false);
    }, 1200);
  };

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage = {
      id: messages.length + 1,
      sender: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    const messageToSend = inputText;
    setInputText('');

    simulateMashaReply(messageToSend);
  };

  const handleSuggestionClick = (suggestion) => {
    const userMessage = {
      id: messages.length + 1,
      sender: 'user',
      text: suggestion,
      timestamp: new Date()
    };
    setMessages((prev) => [...prev, userMessage]);
    simulateMashaReply(suggestion);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 50, scale: 0.95 }}
          transition={{ duration: 0.3 }}
          className="fixed bottom-6 right-6 w-[92vw] sm:w-[400px] h-[600px] rounded-3xl glass-premium shadow-2xl z-50 flex flex-col overflow-hidden border border-brand-violet/30"
        >
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-brand-electric/30 to-brand-violet/30 border-b border-brand-text/10 flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full border border-brand-violet/40 bg-black/50 flex items-center justify-center relative">
                <Bot className="text-brand-cyan" size={20} />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-brand-card"></span>
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-brand-text flex items-center space-x-1">
                  <span>Masha IA</span>
                  <Sparkles size={12} className="text-brand-violet animate-pulse" />
                </h3>
                <span className="text-[10px] text-emerald-400 font-semibold uppercase tracking-wider">Asistente Virtual Activo</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-brand-text/10 text-brand-text-muted hover:text-brand-text transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl p-3.5 text-sm ${
                    msg.sender === 'user'
                      ? 'bg-brand-violet text-white rounded-tr-none'
                      : 'bg-brand-text/5 border border-brand-text/10 text-brand-text rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                  <span className="text-[9px] text-white/40 block text-right mt-1">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-brand-text/5 border border-brand-text/10 rounded-2xl rounded-tl-none p-4 flex items-center space-x-1.5">
                  <span className="w-2 h-2 bg-brand-cyan rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-brand-cyan rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-brand-cyan rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestion Chips */}
          {messages.length === 1 && (
            <div className="px-4 pb-2 flex flex-wrap gap-2">
              {quickSuggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="text-xs bg-brand-text/5 hover:bg-brand-violet/20 border border-brand-text/10 hover:border-brand-violet/40 rounded-full px-3 py-1.5 text-brand-text-muted hover:text-brand-text transition-all duration-200 active:scale-95"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 bg-brand-card/80 border-t border-brand-text/5 flex items-center space-x-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Preguntale algo a Masha..."
              className="flex-1 bg-brand-text/5 focus:bg-brand-text/10 border border-brand-text/10 focus:border-brand-violet/40 rounded-xl px-4 py-3 text-sm text-brand-text placeholder-gray-500 focus:outline-none transition-all"
            />
            <button
              type="submit"
              className="p-3 rounded-xl bg-gradient-to-r from-brand-electric to-brand-violet text-white hover:scale-105 active:scale-95 transition-all"
            >
              <SendHorizontal size={16} />
            </button>
          </form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
