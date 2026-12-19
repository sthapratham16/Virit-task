
const { authenticate } = require('@google-cloud/local-auth');
const fs = require('fs');
const path = require('path');

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly'
];

async function authenticateGmail() {
  try {
    const credentialsPath = path.join(
      process.cwd(),
      'credentials.json'
    );

    const tokenPath = path.join(
      process.cwd(),
      'token.json'
    );

    if (!fs.existsSync(credentialsPath)) {
      throw new Error('credentials.json was not found!');
    }

    const client = await authenticate({
      scopes: SCOPES,
      keyfilePath: credentialsPath
    });

    fs.writeFileSync(
      tokenPath,
      JSON.stringify(client.credentials, null, 2)
    );

    console.log('Gmail authentication successful!');
    console.log('token.json created successfully!');

  } catch (error) {
    console.error('Gmail authentication failed:', error);
    process.exitCode = 1;
  }
}

authenticateGmail();
