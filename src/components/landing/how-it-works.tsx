"use client";

import { Upload, Bot, Share2, MessageSquare } from "lucide-react";

const steps = [
  {
    id: 1,
    name: "Upload Your Documents",
    description: "Drag and drop your PDF, Word, or text files. Our system supports multiple formats and handles files up to 20MB.",
    icon: Upload,
    color: "bg-blue-500"
  },
  {
    id: 2,
    name: "AI Processing Magic",
    description: "Our advanced AI extracts, analyzes, and creates embeddings from your content using state-of-the-art NLP technology.",
    icon: Bot,
    color: "bg-purple-500"
  },
  {
    id: 3,
    name: "Get Your Chatbot",
    description: "Receive a unique chatbot URL and embeddable iframe code that you can share or integrate anywhere.",
    icon: Share2,
    color: "bg-green-500"
  },
  {
    id: 4,
    name: "Start Conversations",
    description: "Users can now ask questions about your documents and get intelligent, contextual responses instantly.",
    icon: MessageSquare,
    color: "bg-orange-500"
  }
];

export function HowItWorks() {
  return (
    <section className="py-8 sm:py-12 bg-slate-50 dark:bg-slate-800">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-base font-semibold leading-7 text-blue-600 dark:text-blue-400">
            Simple Process
          </h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            How it works
          </p>
          <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300">
            From document to chatbot in just a few simple steps. No technical knowledge required.
          </p>
        </div>
        
        <div className="mx-auto mt-12 max-w-2xl sm:mt-16 lg:mt-18 lg:max-w-none">
          <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-0">
            {steps.map((step, stepIdx) => (
              <div key={step.name} className="relative flex flex-col items-center text-center">
                {/* Connection line */}
                {stepIdx < steps.length - 1 && (
                  <div className="absolute top-12 left-1/2 hidden h-0.5 w-full bg-slate-200 dark:bg-slate-600 lg:block" 
                       style={{ transform: 'translateX(50%)' }} />
                )}
                
                {/* Step icon */}
                <div className={`relative flex h-14 w-14 items-center justify-center rounded-full ${step.color} text-white shadow-lg`}>
                  <step.icon className="h-7 w-7" aria-hidden="true" />
                  <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-slate-100 shadow">
                    {step.id}
                  </div>
                </div>
                
                {/* Step content */}
                <div className="mt-4">
                  <h3 className="text-base font-semibold leading-6 text-slate-900 dark:text-slate-100">
                    {step.name}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="mt-12 flex justify-center">
          <div className="rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-xl ring-1 ring-slate-900/5 dark:ring-slate-100/5">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-semibold text-sm">
                  AI
                </div>
                <div className="h-10 w-10 rounded-full bg-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                  RAG
                </div>
                <div className="h-10 w-10 rounded-full bg-green-500 flex items-center justify-center text-white font-semibold text-sm">
                  NLP
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Powered by cutting-edge AI technology
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Vector embeddings, semantic search, and natural language processing
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}