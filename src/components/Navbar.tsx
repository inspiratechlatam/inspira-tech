
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Menu } from "lucide-react";
import EnrollButton from "./EnrollButton";
import LanguageSwitch, { Lang } from "./LanguageSwitch";

type NavbarProps = {
  /** Selector de idioma opcional (solo lo usa la página para empresas). */
  language?: { lang: Lang; onChange: (lang: Lang) => void };
};

const Navbar = ({ language }: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Fondo oscuro fijo en todas las páginas que no son la landing (el texto es blanco)
  const navBackground = !isHomePage || isScrolled ? "bg-inspira-darkBlue shadow-md py-2" : "bg-transparent";

  const navLinks = [{
    name: "Inicio",
    href: "/",
    isLocal: false
  }, {
    name: "El programa",
    href: isHomePage ? "#programa" : "/#programa",
    isLocal: isHomePage
  }, {
    name: "Contenido",
    href: isHomePage ? "#contenido" : "/#contenido",
    isLocal: isHomePage
  }, {
    name: "Precio",
    href: isHomePage ? "#precios" : "/#precios",
    isLocal: isHomePage
  }, {
    name: "Equipo",
    href: isHomePage ? "#mentores" : "/#mentores",
    isLocal: isHomePage
  }, {
    name: "Comunidad",
    href: isHomePage ? "#comunidad" : "/#comunidad",
    isLocal: isHomePage
  }, {
    name: "Recursos",
    href: "/recursos",
    isLocal: false
  }, {
    name: "FAQ",
    href: isHomePage ? "#faq" : "/#faq",
    isLocal: isHomePage
  }];

  return (
    <nav className={cn("fixed w-full z-50 transition-all duration-300 py-4 px-6", navBackground)}>
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center">
          <img 
            src="/images/logo-navbar.png" 
            alt="Inspira Tech Logo"
            className="h-8 w-auto"
          />
        </Link>

        <div className="hidden lg:flex items-center space-x-5 xl:space-x-8 text-sm xl:text-base whitespace-nowrap">
          {navLinks.map(link => (
            link.isLocal ? (
              <a 
                key={link.name} 
                href={link.href} 
                className="text-white hover:text-inspira-turquoise transition-colors font-medium"
              >
                {link.name}
              </a>
            ) : (
              <Link
                key={link.name}
                to={link.href}
                className="text-white hover:text-inspira-turquoise transition-colors font-medium"
              >
                {link.name}
              </Link>
            )
          ))}
          {language && <LanguageSwitch lang={language.lang} onChange={language.onChange} />}
          <EnrollButton
            location="navbar"
            short
            className="bg-inspira-turquoise text-inspira-darkBlue font-bold px-4 py-2 rounded-full hover:bg-opacity-90 transition-all text-center"
          />
        </div>

        <div className="flex items-center gap-3 lg:hidden">
          {language && <LanguageSwitch lang={language.lang} onChange={language.onChange} />}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-white p-2">
            <Menu size={24} />
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-inspira-darkBlue py-4 px-6 shadow-md">
          {navLinks.map(link => (
            link.isLocal ? (
              <a 
                key={link.name} 
                href={link.href} 
                className="block py-2 text-white hover:text-inspira-turquoise transition-colors" 
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </a>
            ) : (
              <Link
                key={link.name}
                to={link.href}
                className="block py-2 text-white hover:text-inspira-turquoise transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            )
          ))}
          <EnrollButton
            location="navbar_movil"
            short
            className="block mt-2 bg-inspira-turquoise text-inspira-darkBlue font-bold px-4 py-2 rounded-full hover:bg-opacity-90 transition-all text-center"
            onClick={() => setIsMenuOpen(false)}
          />
        </div>
      )}
    </nav>
  );
};

export default Navbar;
