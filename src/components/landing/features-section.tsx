"use client";

import { 
  Bot, 
  FileText, 
  Zap, 
  Shield, 
  Code, 
  BarChart3,
  MessageSquare,
  Upload,
  Settings
} from "lucide-react";

const features = [
  {
    name: "Smart Document Processing",
    description: "Advanced text extraction from PDFs, Word documents, and text files with OCR support for scanned documents.",
    icon: FileText,
    color: "text-blue-600 bg-blue-50"
  },
  {
    name: "Instant Chatbot Creation",
    description: "Generate intelligent chatbots in seconds using state-of-the-art RAG (Retrieval-Augmented Generation) technology.",
    icon: Bot,
    color: "text-purple-600 bg-purple-50"
  },
  {
    name: "Lightning Fast Responses",
    description: "Vector-powered search ensures your chatbot finds relevant information and responds instantly to user queries.",
    icon: Zap,
    color: "text-yellow-600 bg-yellow-50"
  },
  {
    name: "Embeddable Anywhere",
    description: "Get iframe code to embed your chatbot on any website, blog, or application with customizable styling.",
    icon: Code,
    color: "text-green-600 bg-green-50"
  },
  {
    name: "Secure & Private",
    description: "Your documents are processed securely with enterprise-grade encryption and privacy protection.",
    icon: Shield,
    color: "text-red-600 bg-red-50"
  },
  {
    name: "Analytics Dashboard",
    description: "Track chatbot performance, user interactions, and popular questions with detailed analytics.",
    icon: BarChart3,
    color: "text-indigo-600 bg-indigo-50"
  },
  {
    name: "Natural Conversations",
    description: "Streaming responses and conversation memory create natural, engaging chat experiences for users.",
    icon: MessageSquare,
    color: "text-pink-600 bg-pink-50"
  },
  {
    name: "Easy File Management",
    description: "Drag-and-drop interface with support for multiple file formats and batch processing capabilities.",
    icon: Upload,
    color: "text-cyan-600 bg-cyan-50"
  },
  {
    name: "Customizable Settings",
    description: "Configure chatbot behavior, appearance, and responses to match your brand and requirements.",
    icon: Settings,
    color: "text-orange-600 bg-orange-50"
  }
];

export function FeaturesSection() {
  return (
    <section className="py-8 sm:py-12 bg-white dark:bg-slate-900">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-base font-semibold leading-7 text-blue-600 dark:text-blue-400">
            Everything you need
          </h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">
            Powerful features for intelligent chatbots
          </p>
          <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300">
            Transform your documents into interactive AI assistants with our comprehensive suite of tools and features.
          </p>
        </div>
        
        <div className="mx-auto mt-12 max-w-2xl sm:mt-16 lg:mt-18 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-6 gap-y-12 lg:max-w-none lg:grid-cols-3">
            {features.map((feature) => (
              <div key={feature.name} className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-slate-900 dark:text-slate-100">
                  <div className={`rounded-lg p-2 ${feature.color}`}>
                    <feature.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  {feature.name}
                </dt>
                <dd className="mt-3 flex flex-auto flex-col text-sm leading-6 text-slate-600 dark:text-slate-300">
                  <p className="flex-auto">{feature.description}</p>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}