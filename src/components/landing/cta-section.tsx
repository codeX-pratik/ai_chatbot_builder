"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

export function CTASection() {
  return (
    <section className="relative isolate overflow-hidden bg-slate-900 py-24 sm:py-32">
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_var(--tw-gradient-stops))] from-purple-900/20 via-transparent to-transparent" />
      
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-8 flex justify-center">
            <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-slate-300 ring-1 ring-white/10 hover:ring-white/20">
              Join thousands of users creating AI chatbots{" "}
              <span className="font-semibold text-white">
                <span className="absolute inset-0" aria-hidden="true" />
                Start free today <ArrowRight className="inline h-4 w-4" />
              </span>
            </div>
          </div>
          
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to transform your documents?
          </h2>
          
          <p className="mt-6 text-lg leading-8 text-slate-300">
            Create your first AI chatbot in minutes. No credit card required, 
            no setup fees, just upload and go.
          </p>
          
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Link href="/upload">
              <Button 
                size="lg" 
                className="bg-white text-slate-900 hover:bg-slate-100 font-semibold"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Create Your First Chatbot
              </Button>
            </Link>
            <Button 
              variant="outline" 
              size="lg"
              className="border-white/20 text-white hover:bg-white/10"
            >
              Learn More
            </Button>
          </div>
          
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">10,000+</div>
              <div className="text-sm text-slate-400">Documents Processed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">5,000+</div>
              <div className="text-sm text-slate-400">Active Chatbots</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white">99.9%</div>
              <div className="text-sm text-slate-400">Uptime</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}