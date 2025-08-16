"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, Bot, FileText, Share2 } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 py-20 sm:py-32">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-50/50 via-transparent to-purple-50/50 dark:from-blue-900/20 dark:via-transparent dark:to-purple-900/20" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-100/20 via-transparent to-transparent dark:from-blue-800/20" />
      
      {/* Floating elements with gentle animations */}
      <motion.div 
        className="absolute top-20 left-10 w-16 h-16 bg-blue-200/20 dark:bg-blue-800/20 rounded-full blur-lg" 
        animate={{ 
          y: [0, -10, 0],
          opacity: [0.3, 0.6, 0.3]
        }}
        transition={{ 
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />
      <motion.div 
        className="absolute top-40 right-20 w-24 h-24 bg-purple-200/20 dark:bg-purple-800/20 rounded-full blur-lg" 
        animate={{ 
          y: [0, 15, 0],
          x: [0, -5, 0],
          opacity: [0.2, 0.5, 0.2]
        }}
        transition={{ 
          duration: 6,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1
        }}
      />
      <motion.div 
        className="absolute bottom-20 left-1/4 w-12 h-12 bg-green-200/20 dark:bg-green-800/20 rounded-full blur-lg" 
        animate={{ 
          y: [0, -8, 0],
          opacity: [0.4, 0.7, 0.4]
        }}
        transition={{ 
          duration: 5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 2
        }}
      />
      
      <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <motion.div 
            className="mb-8 flex justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="relative rounded-full px-3 py-1 text-sm leading-6 text-slate-600 dark:text-slate-300 ring-1 ring-slate-900/10 dark:ring-slate-100/10 hover:ring-slate-900/20 dark:hover:ring-slate-100/20 transition-all duration-300">
              Transform documents into intelligent chatbots{" "}
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                <span className="absolute inset-0" aria-hidden="true" />
                in seconds <ArrowRight className="inline h-4 w-4" />
              </span>
            </div>
          </motion.div>
          
          <motion.h1 
            className="text-4xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-6xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            Build{" "}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Chatbots
            </span>{" "}
            from Your Documents
          </motion.h1>
          
          <motion.p 
            className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            Upload PDFs, Word docs, or text files and instantly create shareable chatbots 
            that can answer questions about your content. No coding required.
          </motion.p>
          
          <motion.div 
            className="mt-10 flex items-center justify-center gap-x-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <Link href="/upload">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 transition-all duration-300 hover:scale-105">
                Get Started Free
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Button variant="outline" size="lg" className="transition-all duration-300 hover:scale-105">
              View Demo
            </Button>
          </motion.div>
          
          <motion.div 
            className="mt-16 flow-root sm:mt-24"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.8 }}
          >
            <div className="-m-2 rounded-xl bg-slate-900/5 dark:bg-slate-100/5 p-2 ring-1 ring-inset ring-slate-900/10 dark:ring-slate-100/10 lg:-m-4 lg:rounded-2xl lg:p-4">
              <div className="rounded-md bg-white dark:bg-slate-800 p-8 shadow-2xl ring-1 ring-slate-900/10 dark:ring-slate-100/10">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
                  <motion.div 
                    className="flex flex-col items-center text-center"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="rounded-lg bg-blue-50 dark:bg-blue-900/30 p-3 transition-colors duration-300">
                      <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Upload Documents</h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Support for PDF, DOCX, DOC, and TXT files up to 20MB
                    </p>
                  </motion.div>
                  
                  <motion.div 
                    className="flex flex-col items-center text-center"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="rounded-lg bg-purple-50 dark:bg-purple-900/30 p-3 transition-colors duration-300">
                      <Bot className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">AI Processing</h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Advanced RAG technology extracts and understands your content
                    </p>
                  </motion.div>
                  
                  <motion.div 
                    className="flex flex-col items-center text-center"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="rounded-lg bg-green-50 dark:bg-green-900/30 p-3 transition-colors duration-300">
                      <Share2 className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">Share Anywhere</h3>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                      Get embeddable iframe code to add to any website
                    </p>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}