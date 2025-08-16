import { NextResponse } from 'next/server';
import { testGeminiConnection, generateGeminiEmbeddings } from '@/lib/clients/gemini';

export async function GET() {
  try {
    console.log('🧪 Testing Gemini API connection...');
    
    // Check if API key is configured
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      return NextResponse.json({
        success: false,
        error: 'Gemini API key not configured',
        message: 'Please set GEMINI_API_KEY in your environment variables'
      }, { status: 400 });
    }

    // Test chat completion
    console.log('Testing chat completion...');
    const isChatConnected = await testGeminiConnection();
    
    if (!isChatConnected) {
      return NextResponse.json({
        success: false,
        error: 'Gemini chat API connection failed',
        message: 'Please check your API key and try again'
      }, { status: 500 });
    }

    // Test embeddings
    console.log('Testing embeddings...');
    let embeddingTest = false;
    try {
      const testEmbeddings = await generateGeminiEmbeddings(['Hello world']);
      embeddingTest = testEmbeddings.length > 0 && testEmbeddings[0].length === 768;
    } catch (error) {
      console.error('Embedding test failed:', error);
    }
    
    return NextResponse.json({
      success: true,
      message: 'Gemini API connection successful!',
      details: {
        chatModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
        embeddingModel: 'text-embedding-004',
        embeddingDimensions: 768,
        provider: 'Google Gemini',
        chatWorking: isChatConnected,
        embeddingsWorking: embeddingTest
      }
    });

  } catch (error) {
    console.error('Gemini test error:', error);
    return NextResponse.json({
      success: false,
      error: 'Test failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}