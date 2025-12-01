const fs = require('fs');
const path = require('path');

// Credentials for admin access. In a real deployment, set these as environment
// variables rather than hardcoding them. The credentials used here match the
// values provided by the user.
const ADMIN_EMAIL = 'zakarya.anas.alhadad@gmail.com';
const ADMIN_PASSWORD = 'P@$sw0rd.C0M';

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: 'Method Not Allowed'
    };
  }

  let credentials;
  try {
    credentials = JSON.parse(event.body);
  } catch (err) {
    return {
      statusCode: 400,
      body: 'Invalid JSON'
    };
  }

  const { email, password } = credentials;

  // Basic credential check
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return {
      statusCode: 401,
      body: 'Unauthorized'
    };
  }

  const responsesFile = path.join(__dirname, 'responses.json');
  let responses = [];

  try {
    if (fs.existsSync(responsesFile)) {
      const fileData = fs.readFileSync(responsesFile, 'utf8');
      responses = JSON.parse(fileData);
    }
  } catch (err) {
    console.error('Error reading responses file:', err);
    return {
      statusCode: 500,
      body: 'Failed to read responses'
    };
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ responses })
  };
};