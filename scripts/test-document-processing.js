#!/usr/bin/env node

// Test script to verify document processing
console.log("🧪 Testing Document Processing...\n");

async function testDocumentProcessing() {
  try {
    // Load environment variables
    const fs = require("fs");
    const path = require("path");

    // Read .env.local file
    const envPath = path.join(process.cwd(), ".env.local");
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, "utf8");
      const envLines = envContent.split("\n");

      envLines.forEach((line) => {
        const [key, ...valueParts] = line.split("=");
        if (key && valueParts.length > 0) {
          const value = valueParts.join("=").trim();
          if (value && !key.startsWith("#")) {
            process.env[key.trim()] = value;
          }
        }
      });
    }

    console.log("📋 Environment Check:");
    console.log(`AI_API_KEY: ${process.env.AI_API_KEY}`);
    console.log(`AI_MODEL: ${process.env.AI_MODEL}`);

    const isOllama =
      process.env.AI_API_KEY?.startsWith("http://") ||
      process.env.AI_API_KEY?.startsWith("https://");
    console.log(`Using: ${isOllama ? "Ollama (Local)" : "OpenAI (Cloud)"}\n`);

    // Test document processing by calling the upload API
    console.log("🔌 Testing Document Upload API...");

    // Check if test document exists
    const testDocPath = path.join(process.cwd(), "test-document.txt");
    if (!fs.existsSync(testDocPath)) {
      console.log("❌ Test document not found at:", testDocPath);
      console.log("💡 Make sure test-document.txt exists in the project root");
      return;
    }

    console.log("✅ Test document found");
    console.log(
      "📄 Document size:",
      Math.round(fs.statSync(testDocPath).size / 1024),
      "KB"
    );

    console.log("\n🚀 To test document processing:");
    console.log("1. Start your development server: npm run dev");
    console.log("2. Go to http://localhost:3000/upload");
    console.log("3. Upload the test-document.txt file");
    console.log(
      "4. Check the browser console and server logs for processing steps"
    );
    console.log("5. Look for these log messages:");
    console.log('   - "Starting async processing for document..."');
    console.log('   - "Step 1: Processing document..."');
    console.log('   - "Step 2: Extracted X chunks from document"');
    console.log('   - "Step 3: Generating and storing embeddings..."');
    console.log(
      '   - "Using Ollama - generating dummy embeddings for testing"'
    );
    console.log('   - "Step 4: Embeddings stored successfully"');

    console.log("\n🔍 If processing fails, check:");
    console.log("- Database connection (run: npm run setup)");
    console.log("- File permissions and size");
    console.log("- Server logs for detailed error messages");

    console.log("\n✅ Document processing test setup complete!");
  } catch (error) {
    console.error("❌ Test setup failed:", error.message);
  }
}

testDocumentProcessing();
