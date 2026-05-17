"use client";

import Link from "next/link";
import Image from "next/image";
import { Facebook, Twitter, Instagram, Linkedin, Mail } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden mt-20 mx-4 mb-6 rounded-[3rem]" style={{ background: 'var(--gradient-dark)', boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.2)' }}>
      {/* Top Gradient Line */}
      <div className="absolute top-0 left-0 right-0 h-1 rounded-t-[3rem]" style={{ background: 'linear-gradient(90deg, transparent 0%, #00D084 50%, transparent 100%)' }}></div>
      
      {/* Decorative Floating Blobs */}
      <div className="absolute top-10 right-10 w-64 h-64 rounded-full opacity-10 floating" style={{ background: 'radial-gradient(circle, rgba(0, 208, 132, 0.4) 0%, transparent 70%)' }}></div>
      <div className="absolute bottom-10 left-10 w-48 h-48 rounded-full opacity-10 floating" style={{ background: 'radial-gradient(circle, rgba(0, 232, 156, 0.4) 0%, transparent 70%)', animationDelay: '1s' }}></div>
      
      <div className="max-w-7xl mx-auto px-8 py-16 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-12">
          {/* Brand Section */}
          <div className="lg:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              <Image
                src="/venda-logo.png"
                alt="Venda Shop logo"
                width={48}
                height={48}
                className="h-12 w-12 rounded-xl"
                priority
              />
              <span className="text-2xl font-black gradient-cta-text">Venda Shop</span>
            </div>
            <p className="text-gray-400 leading-relaxed mb-6">
              Your trusted wholesale partner for all consumer products in Kenya. Bulk pricing, genuine products, nationwide delivery.
            </p>
            <div className="flex gap-3">
              {[
                { icon: Facebook, href: "#" },
                { icon: Twitter, href: "#" },
                { icon: Instagram, href: "#" },
                { icon: Linkedin, href: "#" }
              ].map((social, idx) => (
                <a
                  key={idx}
                  href={social.href}
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-gray-400 transition-all duration-400 hover:scale-110 group relative overflow-hidden"
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    backdropFilter: 'blur(10px)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--gradient-primary)';
                    e.currentTarget.style.borderColor = 'transparent';
                    e.currentTarget.style.color = 'white';
                    e.currentTarget.style.transform = 'translateY(-4px) scale(1.1) rotate(5deg)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 230, 118, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
                    e.currentTarget.style.color = '#9CA3AF';
                    e.currentTarget.style.transform = 'translateY(0) scale(1) rotate(0deg)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <social.icon className="w-5 h-5 relative z-10" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white text-sm font-bold mb-6 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { label: "All Products", href: "/" },
                { label: "Become a Seller", href: "/become-seller" },
                { label: "Delivery Partner", href: "/become-delivery-person" },
                { label: "About Us", href: "/about" }
              ].map((link, idx) => (
                <li key={idx}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-[#00D084] transition-all duration-300 inline-block relative group"
                    style={{ paddingLeft: '0' }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.paddingLeft = '20px';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.paddingLeft = '0';
                    }}
                  >
                    <span className="absolute left-0 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-white text-sm font-bold mb-6 uppercase tracking-wider">Support</h4>
            <ul className="space-y-3">
              {[
                { label: "Help Center", href: "#", external: false },
                { label: "Contact Us", href: "/contact", external: false },
                { label: "Terms of Service", href: "/terms-of-service", external: true },
                { label: "Privacy Policy", href: "/privacy-policy", external: true }
              ].map((link, idx) => (
                <li key={idx}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-[#00D084] transition-all duration-300 inline-block relative group"
                      style={{ paddingLeft: '0' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.paddingLeft = '20px';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.paddingLeft = '0';
                      }}
                    >
                      <span className="absolute left-0 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-gray-400 hover:text-[#00D084] transition-all duration-300 inline-block relative group"
                      style={{ paddingLeft: '0' }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.paddingLeft = '20px';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.paddingLeft = '0';
                      }}
                    >
                      <span className="absolute left-0 opacity-0 group-hover:opacity-100 transition-opacity">→</span>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white text-sm font-bold mb-6 uppercase tracking-wider">Stay Updated</h4>
            <p className="text-gray-400 text-sm mb-4">
              Subscribe to get special offers and updates.
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Your email"
                className="flex-1 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-[#00D084] focus:ring-[#00D084]/20 rounded-2xl px-4 py-3 backdrop-blur-sm transition-all duration-300 focus:bg-white/10"
              />
              <Button
                className="text-white font-bold transition-all duration-300 hover:scale-105 hover:rotate-6 rounded-2xl px-5 relative overflow-hidden group"
                style={{
                  background: 'var(--gradient-primary)',
                  boxShadow: '0 4px 12px rgba(0, 208, 132, 0.3)'
                }}
              >
                <Mail className="w-4 h-4 relative z-10" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>
              </Button>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px mb-8 relative overflow-hidden">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg, transparent 0%, #333333 20%, #333333 80%, transparent 100%)' }}></div>
          <div className="absolute inset-0 shimmer opacity-20" style={{ background: 'linear-gradient(90deg, transparent 0%, rgba(0, 230, 118, 0.5) 50%, transparent 100%)', backgroundSize: '200% 100%' }}></div>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-gray-400 text-sm font-medium">
            © 2026 <span className="gradient-cta-text font-bold">Venda Shop</span>. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">Secure Payments</span>
            <div className="flex gap-2">
              {/* Visa */}
              <div className="w-12 h-8 bg-white rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg">
                <svg className="w-8 h-8" viewBox="0 0 48 32" fill="none">
                  <rect width="48" height="32" rx="4" fill="white"/>
                  <path d="M19.8 21.6L22.2 10.4H25.2L22.8 21.6H19.8ZM33.6 10.6C33 10.4 32.1 10.2 31 10.2C28 10.2 25.9 11.7 25.9 13.9C25.9 15.5 27.4 16.4 28.5 16.9C29.7 17.4 30.1 17.7 30.1 18.2C30.1 18.9 29.2 19.2 28.4 19.2C27.2 19.2 26.5 19 25.6 18.6L25.2 18.4L24.8 20.9C25.5 21.2 26.8 21.5 28.2 21.5C31.4 21.5 33.4 20 33.5 17.7C33.5 16.4 32.6 15.4 30.7 14.6C29.7 14.1 29.1 13.8 29.1 13.3C29.1 12.8 29.7 12.3 30.9 12.3C31.8 12.3 32.5 12.5 33 12.7L33.3 12.8L33.6 10.6ZM39.2 10.4H36.9C36.2 10.4 35.6 10.6 35.3 11.3L30.8 21.6H34L34.7 19.7H38.5L38.9 21.6H42L39.2 10.4ZM35.7 17.3L37.1 13.4L37.9 17.3H35.7ZM17.8 10.4L14.9 18.2L14.6 16.7C14.1 15.1 12.5 13.3 10.7 12.4L13.4 21.6H16.6L21.1 10.4H17.8Z" fill="#1434CB"/>
                </svg>
              </div>
              
              {/* Mastercard */}
              <div className="w-12 h-8 bg-white rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg">
                <svg className="w-7 h-7" viewBox="0 0 48 32" fill="none">
                  <circle cx="18" cy="16" r="10" fill="#EB001B"/>
                  <circle cx="30" cy="16" r="10" fill="#F79E1B"/>
                  <path d="M24 9C21.8 10.7 20.4 13.2 20.4 16C20.4 18.8 21.8 21.3 24 23C26.2 21.3 27.6 18.8 27.6 16C27.6 13.2 26.2 10.7 24 9Z" fill="#FF5F00"/>
                </svg>
              </div>
              
              {/* M-Pesa */}
              <div className="w-16 h-8 bg-white rounded-lg flex items-center justify-center px-1 transition-all duration-300 hover:scale-110 hover:shadow-lg">
                <svg className="w-full h-6" viewBox="0 0 200 60" fill="none">
                  {/* LIPA NA text */}
                  <text x="2" y="35" fill="#00A651" fontSize="18" fontWeight="600" fontFamily="Arial, sans-serif">LIPA NA</text>
                  
                  {/* m-pesa with phone icon */}
                  <text x="75" y="35" fill="#00A651" fontSize="18" fontWeight="700" fontFamily="Arial, sans-serif">m</text>
                  
                  {/* Phone icon */}
                  <rect x="93" y="15" width="18" height="28" rx="2" fill="none" stroke="#D0D0D0" strokeWidth="1.5"/>
                  <rect x="95" y="18" width="14" height="20" fill="#FFFFFF"/>
                  <path d="M100 40 L102 42 L105 39" stroke="#E53935" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  
                  {/* pesa text */}
                  <text x="115" y="35" fill="#00A651" fontSize="18" fontWeight="700" fontFamily="Arial, sans-serif">pesa</text>
                </svg>
              </div>
              
              {/* PayPal */}
              <div className="w-12 h-8 bg-white rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none">
                  <path d="M20.067 8.478c.492.88.556 2.014.3 3.327-.74 3.806-3.276 5.12-6.514 5.12h-.5a.805.805 0 00-.794.68l-.04.22-.63 3.993-.028.15a.805.805 0 01-.794.681H7.803a.483.483 0 01-.477-.558L9.65 7.3a.972.972 0 01.957-.817h4.863c.868 0 1.638.076 2.29.24 1.13.283 1.977.86 2.307 1.755z" fill="#179BD7"/>
                  <path d="M8.607 6.483h4.863c.868 0 1.638.076 2.29.24.182.046.357.098.525.158.168.06.33.126.484.199.462.218.84.506 1.118.877.492.88.556 2.014.3 3.327-.74 3.806-3.276 5.12-6.514 5.12h-.5a.805.805 0 00-.794.68l-.04.22-.63 3.993-.028.15a.805.805 0 01-.794.681H4.624a.483.483 0 01-.477-.558l2.503-15.87a.972.972 0 01.957-.817z" fill="#222D65"/>
                  <path d="M9.037 6.817c.06-.382.296-.668.63-.764a.972.972 0 01.327-.053h4.863c.868 0 1.638.076 2.29.24.182.046.357.098.525.158.168.06.33.126.484.199.154.073.3.153.438.242.492.88.556 2.014.3 3.327-.74 3.806-3.276 5.12-6.514 5.12h-.5a.805.805 0 00-.794.68l-.04.22-.63 3.993-.028.15a.805.805 0 01-.794.681H5.33a.483.483 0 01-.477-.558l2.184-13.635z" fill="#253B80"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
