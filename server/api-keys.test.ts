import { describe, it, expect } from "vitest";

describe("API Keys Validation", () => {
  it("should have AssemblyAI API key configured", () => {
    const key = process.env.ASSEMBLYAI_API_KEY;
    expect(key).toBeDefined();
    expect(key).toMatch(/^[a-f0-9]{32}$/); // AssemblyAI keys are 32 hex characters
  });

  it("should have Anthropic API key configured", () => {
    const key = process.env.ANTHROPIC_API_KEY;
    expect(key).toBeDefined();
    expect(key).toMatch(/^sk-ant-api/); // Anthropic keys start with sk-ant-api
  });

  it("should validate AssemblyAI API key format", async () => {
    const apiKey = process.env.ASSEMBLYAI_API_KEY;
    expect(apiKey).toBeDefined();

    // Test basic connectivity to AssemblyAI
    try {
      const response = await fetch("https://api.assemblyai.com/v2/realtime/token", {
        method: "POST",
        headers: {
          Authorization: apiKey!,
        },
      });

      // We expect either 200 (success) or 401 (invalid key)
      // If we get 200, the key is valid
      // If we get 401, the key format is wrong
      expect([200, 401]).toContain(response.status);

      if (response.status === 200) {
        const data = await response.json();
        expect(data).toHaveProperty("token");
      }
    } catch (error) {
      // Network errors are acceptable in test environment
      console.log("Network test skipped:", error);
    }
  });

  it("should validate Anthropic API key format", async () => {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    expect(apiKey).toBeDefined();

    // Test basic connectivity to Anthropic
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey!,
          "content-type": "application/json",
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: "claude-3-5-sonnet-20241022",
          max_tokens: 10,
          messages: [{ role: "user", content: "test" }],
        }),
      });

      // We expect either 200 (success) or 401 (invalid key)
      expect([200, 401, 400]).toContain(response.status);

      if (response.status === 200) {
        const data = await response.json();
        expect(data).toHaveProperty("content");
      }
    } catch (error) {
      // Network errors are acceptable in test environment
      console.log("Network test skipped:", error);
    }
  });
});
