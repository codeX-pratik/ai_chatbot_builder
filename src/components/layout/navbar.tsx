"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Bot, Home, BarChart3, Upload, Menu, X, ArrowRight } from 'lucide-react';
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSmoothScroll } from '@/hooks/use-smooth-scroll';

interface NavbarProps {
  userName?: string;
  variant?: 'landing' | 'app';
}

export function Navbar({ userName, variant = 'app' }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { scrollToSection } = useSmoothScroll();

  const isActive = (path: string) => {
    if (path === '/') return pathname === path;
    return pathname.startsWith(path);
  };

  const handleNavClick = (href: string) => {
    if (href.startsWith('#')) {
      scrollToSection(href);
    } else {
      window.location.href = href;
    }
    setMobileMenuOpen(false);
  };

  // Different navigation items based on variant
  const landingNavItems = [
    { name: "Features", href: "#features" },
    { name: "How it Works", href: "#how-it-works" },
    { name: "Upload", href: "/upload" },
  ];

  const appNavItems = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/dashboard', label: 'Dashboard', icon: BarChart3, requiresAuth: true },
    { href: '/upload', label: 'Upload', icon: Upload, requiresAuth: true },
  ];

  if (variant === 'landing') {
    return (
      <header className="fixed inset-x-0 top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/20 dark:border-slate-700/20">
        <nav className="flex items-center justify-between p-6 lg:px-8" aria-label="Global">
          <div className="flex lg:flex-1">
            <Link href="/" className="-m-1.5 p-1.5 flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-100">ChatBot Builder</span>
            </Link>
          </div>
          
          <div className="flex lg:hidden">
            <button
              type="button"
              className="-m-2.5 inline-flex items-center justify-center rounded-md p-2.5 text-slate-700 dark:text-slate-300"
              onClick={() => setMobileMenuOpen(true)}
            >
              <span className="sr-only">Open main menu</span>
              <Menu className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          
          <div className="hidden lg:flex lg:gap-x-12">
            {landingNavItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.href)}
                className="text-sm font-semibold leading-6 text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {item.name}
              </button>
            ))}
          </div>
          
          <div className="hidden lg:flex lg:flex-1 lg:justify-end lg:gap-x-4 lg:items-center">
            <ThemeToggle />
            
            <SignedOut>
              <SignInButton mode="modal">
                <Button variant="ghost" className="text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400">
                  Sign In
                </Button>
              </SignInButton>
              <Link href="/upload">
                <Button className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600">
                  Get Started
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </SignedOut>

            <SignedIn>
              <Link href="/dashboard">
                <Button variant="ghost" className="text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400">
                  Dashboard
                </Button>
              </Link>
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "h-8 w-8"
                  }
                }}
              />
            </SignedIn>
          </div>
        </nav>
        
        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden">
            <div className="fixed inset-0 z-50" />
            <div className="fixed inset-y-0 right-0 z-50 w-full overflow-y-auto bg-white dark:bg-slate-900 px-6 py-6 sm:max-w-sm sm:ring-1 sm:ring-slate-900/10 dark:sm:ring-slate-100/10">
              <div className="flex items-center justify-between">
                <Link href="/" className="-m-1.5 p-1.5 flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-xl font-bold text-slate-900 dark:text-slate-100">ChatBot Builder</span>
                </Link>
                <button
                  type="button"
                  className="-m-2.5 rounded-md p-2.5 text-slate-700 dark:text-slate-300"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="sr-only">Close menu</span>
                  <X className="h-6 w-6" aria-hidden="true" />
                </button>
              </div>
              
              <div className="mt-6 flow-root">
                <div className="-my-6 divide-y divide-slate-500/10">
                  <div className="space-y-2 py-6">
                    {landingNavItems.map((item) => (
                      <button
                        key={item.name}
                        onClick={() => handleNavClick(item.href)}
                        className="-mx-3 block w-full text-left rounded-lg px-3 py-2 text-base font-semibold leading-7 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                  <div className="py-6 space-y-4">
                    <div className="flex justify-center pb-4">
                      <ThemeToggle />
                    </div>
                    
                    <SignedOut>
                      <SignInButton mode="modal">
                        <Button variant="ghost" className="w-full justify-start text-slate-900 dark:text-slate-100">
                          Sign In
                        </Button>
                      </SignInButton>
                      <Link href="/upload" className="w-full">
                        <Button className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600">
                          Get Started
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </SignedOut>

                    <SignedIn>
                      <Link href="/dashboard" className="w-full">
                        <Button variant="ghost" className="w-full justify-start text-slate-900 dark:text-slate-100">
                          Dashboard
                        </Button>
                      </Link>
                      <div className="flex justify-center pt-2">
                        <UserButton 
                          appearance={{
                            elements: {
                              avatarBox: "h-8 w-8"
                            }
                          }}
                        />
                      </div>
                    </SignedIn>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>
    );
  }

  // App variant (for dashboard, upload pages)
  return (
    <header className="border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link href="/" className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-100">
                ChatBot Builder
              </span>
            </Link>
            
            <nav className="hidden md:flex items-center space-x-6">
              {appNavItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                
                // Show auth-required items only when signed in
                if (item.requiresAuth) {
                  return (
                    <SignedIn key={item.href}>
                      <Link 
                        href={item.href} 
                        className={`text-sm font-medium transition-colors ${
                          active 
                            ? 'text-blue-600 dark:text-blue-400' 
                            : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        <Icon className="inline h-4 w-4 mr-1" />
                        {item.label}
                      </Link>
                    </SignedIn>
                  );
                }
                
                return (
                  <Link 
                    key={item.href}
                    href={item.href} 
                    className={`text-sm font-medium transition-colors ${
                      active 
                        ? 'text-blue-600 dark:text-blue-400' 
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="inline h-4 w-4 mr-1" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          
          <div className="flex items-center space-x-4">
            <ThemeToggle />
            
            <SignedIn>
              {userName && (
                <span className="hidden sm:block text-sm text-slate-600 dark:text-slate-300">
                  Welcome, {userName}!
                </span>
              )}
              <UserButton 
                appearance={{
                  elements: {
                    avatarBox: "h-8 w-8"
                  }
                }}
              />
            </SignedIn>
            
            <SignedOut>
              <SignInButton mode="modal">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </SignInButton>
            </SignedOut>
          </div>
        </div>
      </div>
    </header>
  );
}