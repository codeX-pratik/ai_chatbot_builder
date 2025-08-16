#!/usr/bin/env node

// Test script to verify Ollama configuration
console.log("🧪 Testing Ollama Configuration...\n");

async function testOllama() {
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

    // Check environment variables
    console.log("📋 Environment Check:");
    console.log(`AI_API_KEY: ${process.env.AI_API_KEY}`);
    console.log(`AI_MODEL: ${process.env.AI_MODEL}`);

    const isOllama =
      process.env.AI_API_KEY?.startsWith("http://") ||
      process.env.AI_API_KEY?.startsWith("https://");
    console.log(`Using: ${isOllama ? "Ollama (Local)" : "OpenAI (Cloud)"}\n`);

    if (isOllama) {
      // Test Ollama endpoint directly
      console.log("🔌 Testing Ollama Connection...");

      try {
        const response = await fetch(`${process.env.AI_API_KEY}/api/tags`);
        if (response.ok) {
          const data = await response.json();
          console.log("✅ Ollama is running");
          console.log(
            `📦 Available models: ${
              data.models?.map((m) => m.name).join(", ") || "None"
            }`
          );

          // Check if the configured model is available
          const configuredModel = process.env.AI_MODEL;
          const hasModel = data.models?.some((m) => m.name === configuredModel);

          if (hasModel) {
            console.log(`✅ Model "${configuredModel}" is available`);

            // Test a simple chat completion
            console.log("\n🤖 Testing Chat Completion...");
            try {
              const chatResponse = await fetch(
                `${process.env.AI_API_KEY}/v1/chat/completions`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    model: configuredModel,
                    messages: [
                      {
                        role: "user",
                        content:
                          'Hello! Just testing the connection. Please respond with "Connection successful!"',
                      },
                    ],
                    max_tokens: 50,
                    temperature: 0.7,
                  }),
                }
              );

              if (chatResponse.ok) {
                const chatData = await chatResponse.json();
                const message = chatData.choices?.[0]?.message?.content;
                if (message) {
                  console.log("✅ Chat completion successful");
                  console.log(`🤖 Response: ${message.trim()}`);
                } else {
                  console.log("⚠️  Chat completion returned empty response");
                }
              } else {
                console.log("❌ Chat completion failed");
                const errorText = await chatResponse.text();
                console.log(`Error: ${errorText}`);
              }
            } catch (chatError) {
              console.log("❌ Chat completion test failed:", chatError.message);
            }
          } else {
            console.log(
              `⚠️  Model "${configuredModel}" not found. Available models:`
            );
            data.models?.forEach((m) => console.log(`   - ${m.name}`));
            console.log(
              `\n💡 To pull the model, run: ollama pull ${configuredModel}`
            );
          }
        } else {
          console.log("❌ Ollama connection failed");
          console.log("💡 Make sure Ollama is running: ollama serve");
        }
      } catch (error) {
        console.log("❌ Cannot connect to Ollama");
        console.log("💡 Make sure Ollama is installed and running");
        console.log("   Download: https://ollama.ai/");
        console.log("   Start: ollama serve");
        console.log(`   Error: ${error.message}`);
      }
    } else {
      console.log("🌐 OpenAI configuration detected");
      console.log(
        "💡 This test is designed for Ollama. For OpenAI testing, use the web interface."
      );
    }

    console.log("\n🎉 Test completed!");
    console.log("\n📝 Next steps:");
    console.log("1. If Ollama is not running: ollama serve");
    console.log("2. If model is missing: ollama pull mistral:7b");
    console.log("3. Start your app: npm run dev");
  } catch (error) {
    console.error("❌ Test failed:", error.message);
  }
}

testOllama();
