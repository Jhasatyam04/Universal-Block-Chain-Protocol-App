"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function AIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<{ role: string; content: string; isTyping?: boolean }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [typingMessage, setTypingMessage] = useState("");
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactForm, setContactForm] = useState({ orderId: "", orderAmount: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const contactFormRef = useRef<HTMLDivElement>(null);

  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typingMessage]);

  
  useEffect(() => {
    if (showContactForm) {
      setTimeout(() => {
        contactFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, [showContactForm]);

  
  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (lastMessage && lastMessage.role === "assistant" && lastMessage.isTyping) {
      let index = 0;
      const fullText = lastMessage.content;
      setTypingMessage("");

      const typingInterval = setInterval(() => {
        if (index < fullText.length) {
          setTypingMessage((prev) => prev + fullText[index]);
          index++;
        } else {
          clearInterval(typingInterval);
          
          setMessages((prev) =>
            prev.map((msg, i) =>
              i === prev.length - 1 ? { ...msg, isTyping: false } : msg
            )
          );
        }
      }, 20); 

      return () => clearInterval(typingInterval);
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return;

    const userMessage = message.trim();
    setMessage("");
    
    
    const newMessages = [...messages, { role: "user", content: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);
    
    try {
      
      const response = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          history: messages.filter(m => !m.isTyping),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();
      
      
      setMessages([...newMessages, { role: "assistant", content: data.response, isTyping: true }]);
      setTypingMessage("");
    } catch (error) {
      setMessages([
        ...newMessages,
        {
          role: "assistant",
          content: "Sorry, I encountered an error. Please try again.",
          isTyping: false,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.message.trim() || !contactForm.orderId.trim() || !contactForm.orderAmount.trim() || !contactForm.email.trim()) return;

    setIsSubmitting(true);
    
    try {
      
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactForm),
      });

      if (!response.ok) {
        throw new Error("Failed to submit");
      }

      
      setMessages([
        ...messages,
        {
          role: "assistant",
          content: `Thank you for reaching out! We've received your inquiry:\n\n📋 Order ID: ${contactForm.orderId}\n💰 Order Amount: ${contactForm.orderAmount}\n� Email: ${contactForm.email}\n📝 Message: ${contactForm.message}\n\nOur support team will get back to you shortly at ${contactForm.email}.`,
          isTyping: true,
        },
      ]);
      
      
      setContactForm({ orderId: "", orderAmount: "", email: "", message: "" });
      setShowContactForm(false);
    } catch (error) {
      setMessages([
        ...messages,
        {
          role: "assistant",
          content: "Sorry, there was an error submitting your message. Please try again or email us directly.",
          isTyping: false,
        },
      ]);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-gradient-to-r from-purple-600 to-violet-600 rounded-full shadow-lg shadow-purple-500/50 flex items-center justify-center text-white hover:shadow-purple-500/70 transition-all hover:scale-110"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        )}
      </motion.button>

      {}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 z-50 w-96 h-[500px] bg-neutral-900 border border-neutral-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {}
            <div className="bg-gradient-to-r from-purple-600 to-violet-600 p-4 flex items-center gap-3 justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-2xl">🤖</span>
                </div>
                <div>
                  <h3 className="text-white font-bold">UBP AI Assistant</h3>
                  <p className="text-purple-100 text-xs">Always here to help</p>
                </div>
              </div>
              <button
                onClick={() => setShowContactForm(true)}
                className="px-3 py-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-white text-xs font-medium transition-all flex items-center gap-1"
                title="Contact Support"
              >
                <span>📞</span>
                <span>Contact</span>
              </button>
            </div>

            {}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {messages.length === 0 ? (
                <div className="text-center text-neutral-400 mt-20">
                  <div className="text-5xl mb-3">👋</div>
                  <p className="text-sm">Hi! How can I help you today?</p>
                  <div className="mt-6 space-y-2">
                    <button
                      onClick={() => setMessage("How do I swap SOL to ETH?")}
                      className="block w-full text-left px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-300 transition-colors"
                    >
                      💱 How do I swap SOL to ETH?
                    </button>
                    <button
                      onClick={() => setMessage("What are the transaction limits?")}
                      className="block w-full text-left px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-300 transition-colors"
                    >
                      📊 What are the transaction limits?
                    </button>
                    <button
                      onClick={() => setMessage("How long does a swap take?")}
                      className="block w-full text-left px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-sm text-neutral-300 transition-colors"
                    >
                      ⏱️ How long does a swap take?
                    </button>
                    <button
                      onClick={() => setShowContactForm(true)}
                      className="block w-full text-left px-4 py-2 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-500 hover:to-violet-500 rounded-lg text-sm text-white font-medium transition-colors"
                    >
                      📞 Contact Support
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                          msg.role === "user"
                            ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white"
                            : "bg-neutral-800 text-neutral-200"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">
                          {msg.role === "assistant" && msg.isTyping ? typingMessage : msg.content}
                          {msg.role === "assistant" && msg.isTyping && (
                            <span className="inline-block w-1 h-4 bg-purple-400 ml-1 animate-pulse" />
                          )}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </>
              )}

              {}
              {showContactForm && (
                <motion.div
                  ref={contactFormRef}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 bg-gradient-to-br from-purple-900/30 to-violet-900/30 border border-purple-500/30 rounded-xl"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">📞</span>
                    <h4 className="text-sm font-bold text-purple-300">Need More Help?</h4>
                  </div>
                  <p className="text-xs text-neutral-400 mb-4">
                    Fill out this form and our support team will assist you directly.
                  </p>
                  <form onSubmit={handleSubmitContact} className="space-y-3">
                    <input
                      type="text"
                      placeholder="Order ID *"
                      value={contactForm.orderId}
                      onChange={(e) => setContactForm({ ...contactForm, orderId: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                    <input
                      type="text"
                      placeholder="Order Amount *"
                      value={contactForm.orderAmount}
                      onChange={(e) => setContactForm({ ...contactForm, orderAmount: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                    <input
                      type="email"
                      placeholder="Email *"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      required
                      className="w-full px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/50"
                    />
                    <textarea
                      placeholder="Describe your issue... *"
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      required
                      rows={3}
                      className="w-full px-3 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/50 resize-none"
                    />
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={isSubmitting || !contactForm.message.trim() || !contactForm.orderId.trim() || !contactForm.orderAmount.trim()}
                        className="flex-1 px-4 py-2 bg-gradient-to-r from-purple-600 to-violet-600 rounded-lg text-white text-xs font-medium hover:from-purple-500 hover:to-violet-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? "Sending..." : "Submit"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowContactForm(false)}
                        className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 rounded-lg text-neutral-300 text-xs font-medium transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </div>

            {}
            <div className="p-4 border-t border-neutral-700">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && !isLoading && handleSendMessage()}
                  placeholder={isLoading ? "AI is thinking..." : "Type your message..."}
                  disabled={isLoading}
                  className="flex-1 px-4 py-2 bg-neutral-800 border border-neutral-700 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50 text-sm disabled:opacity-50"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={isLoading || !message.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-purple-600 to-violet-600 rounded-lg text-white font-medium hover:from-purple-500 hover:to-violet-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isLoading ? (
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
