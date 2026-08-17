
const gatewayUrl = "https://ai.vssa.site/v1/chat/completions";
const apiKey = "sk-ollama-41cc85aced972b82dcee6a0f42ab8987";
const model = "unlimited-ocr";

// A tiny 1x1 transparent PNG pixel base64 URL
const base64Image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

async function testOCR() {
  console.log("Testing AI Gateway OCR endpoint...");
  console.log(`URL: ${gatewayUrl}`);
  console.log(`Model: ${model}`);
  
  try {
    const response = await fetch(gatewayUrl, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: "user",
            content: "OCR this image and return plain text.",
            images: [base64Image.split(',')[1]]
          }
        ],
        max_tokens: 100
      })
    });
    
    console.log(`Status: ${response.status} ${response.statusText}`);
    const data = await response.json();
    console.log("Response Data:", JSON.stringify(data, null, 2));
  } catch (err) {
    console.error("Test failed with error:", err);
  }
}

testOCR();
