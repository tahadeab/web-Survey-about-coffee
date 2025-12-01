const fs = require('fs');
const path = require('path');

// Netlify function to accept survey submissions and persist them to a JSON file.
// The file is stored alongside this function; note that in production a more robust
// datastore (e.g. Fauna, Supabase, or Netlify Blobs) should be used because local
// writes may not persist across cold starts. This implementation is sufficient for
// demo purposes.

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: 'Method Not Allowed'
    };
  }

  // Parse incoming survey data
  let submission;
  try {
    submission = JSON.parse(event.body);
  } catch (err) {
    return {
      statusCode: 400,
      body: 'Invalid JSON'
    };
  }

  const responsesFile = path.join(__dirname, 'responses.json');
  let responses = [];

  // Load existing responses if file exists
  try {
    if (fs.existsSync(responsesFile)) {
      const fileData = fs.readFileSync(responsesFile, 'utf8');
      responses = JSON.parse(fileData);
    }
  } catch (err) {
    // If reading fails, log the error but continue with empty responses
    console.error('Error reading responses file:', err);
  }

  // Append new submission with a timestamp
  responses.push({
    timestamp: new Date().toISOString(),
    data: submission
  });

  // Write updated responses back to the file
  try {
    fs.writeFileSync(responsesFile, JSON.stringify(responses, null, 2));
  } catch (err) {
    console.error('Error writing responses file:', err);
    return {
      statusCode: 500,
      body: 'Failed to save submission'
    };
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ success: true })
  };
};