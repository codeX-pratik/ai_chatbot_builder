// Document processing service for extracting text from various file formats

import { FILE_UPLOAD, DATABASE_CONFIG } from '@/config/constants';

export interface ProcessedDocument {
  text: string;
  metadata: {
    pageCount?: number;
    wordCount: number;
    characterCount: number;
    fileName: string;
    fileSize: number;
    fileType: string;
  };
  chunks: string[];
}

export interface DocumentChunk {
  text: string;
  index: number;
  wordCount: number;
  metadata: {
    startPosition: number;
    endPosition: number;
  };
}

/**
 * Process PDF files using pdf-parse (client-side)
 */
export async function processPDF(file: File): Promise<ProcessedDocument> {
  console.log('Starting PDF processing for:', file.name, 'Size:', file.size);
  
  try {
    // Use pdfjs-dist for browser-compatible PDF processing
    const pdfjsLib = await import('pdfjs-dist');
    console.log('pdfjs-dist loaded, version:', pdfjsLib.version);

    // Set worker source for pdfjs - try multiple CDN options
    try {
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
    } catch (workerError) {
      console.warn('Failed to set worker from cdnjs, trying unpkg:', workerError);
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.js`;
    }

    const arrayBuffer = await file.arrayBuffer();
    console.log('File read as ArrayBuffer, size:', arrayBuffer.byteLength);
    
    const loadingTask = pdfjsLib.getDocument({ 
      data: arrayBuffer,
      // Add some options to handle different PDF types
      verbosity: 0, // Reduce console noise
      isEvalSupported: false,
      disableFontFace: true
    });
    
    const pdf = await loadingTask.promise;
    console.log('PDF loaded successfully, pages:', pdf.numPages);

    let fullText = '';
    const numPages = pdf.numPages;
    let successfulPages = 0;

    // Extract text from each page
    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      try {
        console.log(`Processing page ${pageNum}/${numPages}`);
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        
        const pageText = textContent.items
          .map((item) => {
            if ('str' in item && item.str) {
              return item.str;
            }
            return '';
          })
          .filter(str => str.trim().length > 0)
          .join(' ');

        if (pageText.trim()) {
          fullText += pageText + '\n\n';
          successfulPages++;
          console.log(`Page ${pageNum} extracted ${pageText.length} characters`);
        } else {
          console.log(`Page ${pageNum} had no text content`);
        }
      } catch (pageError) {
        console.warn(`Failed to extract text from page ${pageNum}:`, pageError);
        // Continue with other pages
      }
    }

    const text = fullText.trim();
    console.log(`PDF processing complete. Total text length: ${text.length}, successful pages: ${successfulPages}/${numPages}`);

    if (!text || text.length === 0) {
      console.log('No text extracted - likely a scanned/image-based PDF');
      // If no text extracted, it might be a scanned PDF
      return createPlaceholderDocument(
        file,
        'This PDF appears to be image-based or scanned. The text extraction will be handled on the server using advanced OCR technology.'
      );
    }

    // Success! Return the extracted text
    return {
      text,
      metadata: {
        pageCount: numPages,
        wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
        characterCount: text.length,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      },
      chunks: chunkText(text)
    };
  } catch (error) {
    console.error('PDF processing failed with error:', error);
    
    // Provide more specific error information
    let errorMessage = 'This PDF will be processed on the server to extract text content using advanced PDF parsing libraries.';
    
    if (error instanceof Error) {
      if (error.message.includes('Invalid PDF')) {
        errorMessage = 'This PDF file appears to be corrupted or invalid. Server-side processing will attempt to repair and extract the content.';
      } else if (error.message.includes('password')) {
        errorMessage = 'This PDF is password-protected. Please provide the password or use server-side processing.';
      } else if (error.message.includes('worker')) {
        errorMessage = 'PDF processing worker failed to load. Server-side processing will handle this PDF.';
      }
    }

    // Fallback to server-side processing
    return createPlaceholderDocument(file, errorMessage);
  }
}

function createPlaceholderDocument(file: File, message: string): ProcessedDocument {
  const text = `[PDF Processing Required]\n\nFile: ${file.name}\nSize: ${Math.round(file.size / 1024)} KB\n\n${message}\n\nOnce uploaded, the server will:\n• Extract all text content\n• Handle scanned documents with OCR\n• Process complex layouts and tables\n• Generate optimized text chunks for AI processing`;

  return {
    text,
    metadata: {
      wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
      characterCount: text.length,
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type
    },
    chunks: chunkText(text)
  };
}

/**
 * Process DOCX files using mammoth (client-side)
 */
export async function processDOCX(file: File): Promise<ProcessedDocument> {
  try {
    const mammoth = await import('mammoth');
    const arrayBuffer = await file.arrayBuffer();

    const result = await mammoth.extractRawText({ arrayBuffer });
    const text = result.value;

    if (!text.trim()) {
      throw new Error('No text content found in DOCX file');
    }

    return {
      text,
      metadata: {
        wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
        characterCount: text.length,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      },
      chunks: chunkText(text)
    };
  } catch (error) {
    throw new Error(`DOCX processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Process TXT files
 */
export async function processTXT(file: File): Promise<ProcessedDocument> {
  try {
    const text = await file.text();

    if (!text.trim()) {
      throw new Error('No text content found in TXT file');
    }

    return {
      text,
      metadata: {
        wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
        characterCount: text.length,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      },
      chunks: chunkText(text)
    };
  } catch (error) {
    throw new Error(`TXT processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Process DOC files (legacy Word format)
 */
export async function processDOC(file: File): Promise<ProcessedDocument> {
  try {
    // DOC files (legacy Word format) require server-side processing
    const text = `[DOC Processing Required]\n\nFile: ${file.name}\nSize: ${Math.round(file.size / 1024)} KB\n\nThis legacy Word document (.doc) will be processed on the server to extract text content.\n\nOnce uploaded, the server will:\n• Convert DOC to readable text format\n• Preserve document structure and formatting\n• Extract embedded content\n• Generate optimized text chunks for AI processing\n\nNote: For better compatibility, consider converting to .docx format.`;

    return {
      text,
      metadata: {
        wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
        characterCount: text.length,
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type
      },
      chunks: chunkText(text)
    };
  } catch (error) {
    throw new Error(`DOC processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Main document processor - routes to appropriate handler based on file type
 */
export async function processDocument(file: File): Promise<ProcessedDocument> {
  const fileType = file.type.toLowerCase();

  switch (fileType) {
    case 'application/pdf':
      return processPDF(file);

    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return processDOCX(file);

    case 'application/msword':
      return processDOC(file);

    case 'text/plain':
      return processTXT(file);

    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

/**
 * Split text into chunks for embedding generation
 */
export function chunkText(
  text: string, 
  maxChunkSize: number = DATABASE_CONFIG.chunkSize, 
  overlap: number = DATABASE_CONFIG.chunkOverlap
): string[] {
  if (!text || text.trim().length === 0) {
    return [];
  }

  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const sentence of sentences) {
    const trimmedSentence = sentence.trim();
    if (!trimmedSentence) continue;

    // If adding this sentence would exceed the chunk size, start a new chunk
    if (currentChunk.length + trimmedSentence.length > maxChunkSize && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());

      // Add overlap from the end of the previous chunk
      const words = currentChunk.split(/\s+/);
      const overlapWords = words.slice(-Math.floor(overlap / 10)); // Approximate overlap
      currentChunk = overlapWords.join(' ') + ' ' + trimmedSentence;
    } else {
      currentChunk += (currentChunk ? '. ' : '') + trimmedSentence;
    }
  }

  // Add the last chunk if it has content
  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  // If no sentences were found, split by words
  if (chunks.length === 0) {
    const words = text.split(/\s+/);
    for (let i = 0; i < words.length; i += maxChunkSize / 10) {
      const chunk = words.slice(i, i + maxChunkSize / 10).join(' ');
      if (chunk.trim()) {
        chunks.push(chunk.trim());
      }
    }
  }

  return chunks.filter(chunk => chunk.length > 0);
}

/**
 * Get a preview of the document (first few sentences)
 */
export function getDocumentPreview(text: string, maxLength: number = 300): string {
  if (!text || text.length <= maxLength) {
    return text;
  }

  // Try to cut at sentence boundary
  const sentences = text.split(/[.!?]+/);
  let preview = '';

  for (const sentence of sentences) {
    if (preview.length + sentence.length > maxLength) {
      break;
    }
    preview += sentence + '.';
  }

  // If no complete sentences fit, just truncate
  if (!preview.trim()) {
    preview = text.substring(0, maxLength) + '...';
  }

  return preview.trim();
}

/**
 * Validate file before processing
 */
export function validateFile(file: File): { isValid: boolean; error?: string } {
  // Check file size
  if (file.size > FILE_UPLOAD.maxSize) {
    return {
      isValid: false,
      error: `File size (${Math.round(file.size / 1024 / 1024)}MB) exceeds the maximum allowed size of ${Math.round(FILE_UPLOAD.maxSize / 1024 / 1024)}MB`
    };
  }

  // Check file type
  if (!FILE_UPLOAD.allowedTypes.includes(file.type as typeof FILE_UPLOAD.allowedTypes[number])) {
    return {
      isValid: false,
      error: `File type "${file.type}" is not supported. Allowed types: ${FILE_UPLOAD.allowedExtensions.join(', ')}`
    };
  }

  return { isValid: true };
}