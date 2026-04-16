import * as React from "react";
import { useState, useEffect } from "react";
import { 
  Phone, 
  Mail, 
  MapPin, 
  Menu, 
  X, 
  Lock,
  LayoutDashboard,
  KeyRound,
  Scale
} from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Separator } from "@/src/components/ui/separator";
import { Card, CardContent, CardHeader, CardTitle } from "@/src/components/ui/card";
import { motion, AnimatePresence } from "motion/react";
import { Link, useLocation } from "react-router-dom";

export function Navbar({ 
  siteSettings, 
  user, 
  isAdminView, 
  setIsAdminView, 
  setShowLoginModal 
}: any) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isHome = location.pathname === "/";

  const navLinks = [
    { name: "בית", href: isHome ? "#home" : "/" },
    { name: "תחומי התמחות", href: isHome ? "#expertise" : "/#expertise" },
    { name: "אודות", href: isHome ? "#about" : "/#about" },
    { name: "בלוג", href: "/blog" },
    { name: "צור קשר", href: isHome ? "#contact" : "/#contact" },
  ];

  return (
    <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-border/40">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link to="/" className="flex items-center gap-2">
            <img 
              src={siteSettings.logoUrl} 
              alt="רועי כהן עורך דין" 
              className="h-12 w-auto"
              referrerPolicy="no-referrer"
            />
            <div className="hidden sm:block">
              <p className="font-serif font-bold text-lg leading-tight">רועי כהן</p>
              <p className="text-[10px] uppercase tracking-widest text-primary">עורך דין עצמאי</p>
            </div>
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
          {navLinks.map((link) => (
            link.href.startsWith("#") ? (
              <a key={link.name} href={link.href} className="hover:text-primary transition-colors">{link.name}</a>
            ) : (
              <Link key={link.name} to={link.href} className="hover:text-primary transition-colors">{link.name}</Link>
            )
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm"
            className="hidden md:flex border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            onClick={() => window.location.href = `tel:${siteSettings.phone}`}
          >
            <Phone className="w-4 h-4 ml-2" />
            {siteSettings.phone}
          </Button>
          
          {user ? (
            <Button 
              variant="ghost" 
              size="icon" 
              className="text-primary"
              onClick={() => setIsAdminView(!isAdminView)}
            >
              <LayoutDashboard className="w-5 h-5" />
            </Button>
          ) : (
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setShowLoginModal(true)} 
              className="text-muted-foreground hover:text-primary"
            >
              <Lock className="w-4 h-4" />
            </Button>
          )}

          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden" 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-secondary border-b border-border overflow-hidden"
          >
            <div className="container mx-auto px-4 py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                link.href.startsWith("#") ? (
                  <a key={link.name} href={link.href} onClick={() => setIsMenuOpen(false)} className="text-lg font-medium">{link.name}</a>
                ) : (
                  <Link key={link.name} to={link.href} onClick={() => setIsMenuOpen(false)} className="text-lg font-medium">{link.name}</Link>
                )
              ))}
              <Separator />
              <Button className="gold-bg text-primary-foreground w-full py-6" onClick={() => window.location.href = `tel:${siteSettings.phone}`}>חיוג מהיר</Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

export function Footer({ siteSettings }: any) {
  return (
    <footer className="py-16 border-t border-border/40 bg-background relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-6">
              <img 
                src={siteSettings.logoUrl} 
                alt="Logo" 
                className="h-10 w-auto"
                referrerPolicy="no-referrer"
              />
              <p className="font-serif font-bold text-2xl">רועי כהן עורך דין</p>
            </div>
            <p className="text-muted-foreground max-w-sm leading-relaxed text-lg">
              אני חורט על דגלי מצוינות, אמינות ויחס אישי לכל לקוח. אני מאמין כי תכנון אסטרטגי נכון הוא המפתח להצלחה בכל הליך משפטי.
            </p>
          </div>
          <div>
            <h4 className="font-bold mb-6 text-primary uppercase tracking-widest text-sm">ניווט מהיר</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li><Link to="/" className="hover:text-primary transition-colors">בית</Link></li>
              <li><a href="/#expertise" className="hover:text-primary transition-colors">תחומי התמחות</a></li>
              <li><a href="/#about" className="hover:text-primary transition-colors">אודותיי</a></li>
              <li><Link to="/blog" className="hover:text-primary transition-colors">הבלוג המשפטי</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-6 text-primary uppercase tracking-widest text-sm">שעות פעילות</h4>
            <ul className="space-y-4 text-muted-foreground">
              <li className="flex flex-col gap-1">
                {siteSettings.openingHours.split(", ").map((line: string, i: number) => (
                  <span key={i}>{line}</span>
                ))}
              </li>
            </ul>
          </div>
        </div>
        
        <Separator className="mb-8 opacity-20" />
        
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} רועי כהן עורך דין עצמאי. כל הזכויות שמורות.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-primary transition-colors">מדיניות פרטיות</a>
            <a href="#" className="hover:text-primary transition-colors">תנאי שימוש</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
