const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { RECAUDO_SERVICES, VERIFY_RECAUDO_URL } = require('./environment');
const app = express();
const port = 8084;

const LOG_FILE_PATH = path.join(__dirname, 'check-recaudo-logs.txt');

// Logging utility
function logToFile(message) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}\n`;
  fs.appendFile(LOG_FILE_PATH, logEntry, (err) => {
    if (err) console.error('Failed to write log:', err);
  });
}

// Function to call verify service for each recaudo URL
async function fetchRecaudoViaVerifyService() {
  for (const service of RECAUDO_SERVICES) {
    const verifyUrl = `${VERIFY_RECAUDO_URL}/verify-recaudo?url=${encodeURIComponent(service.url)}&errorRate=${service.errorRate}&count=1`;

    try {
      logToFile(`Calling verify service with target: ${service.url} (errorRate=${service.errorRate})`);
      const res = await axios.get(verifyUrl);
      const data = res.data;

      logToFile(`Response from verify service: ${JSON.stringify(data)}`);

      // Check if any errors exist
      const hasErrors = data.results.some(r => r.errors.length > 0);
      if (!hasErrors) {
        return data;
      }
    } catch (err) {
      logToFile(`Error calling verify service for ${service.url}: ${err.message}`);
    }
  }

  logToFile(`All verify attempts failed. Returning fallback.`);
  return { message: "All recaudo URLs failed verification", hasError: true };
}

// GET endpoint
app.get('/check-recaudo', async (req, res) => {
  const result = await fetchRecaudoViaVerifyService();
  res.json(result);
});

// Start server
app.listen(port, () => {
  logToFile(`check-recaudo service started on port ${port}`);
  console.log(`check-recaudo service running at http://localhost:${port}`);
});