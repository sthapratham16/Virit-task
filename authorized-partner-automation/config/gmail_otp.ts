import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

const credentialsPath = path.resolve(
  process.cwd(),
  'credentials.json'
);

const tokenPath = path.resolve(
  process.cwd(),
  'token.json'
);

const credentials = JSON.parse(
  fs.readFileSync(credentialsPath, 'utf8')
);

const token = JSON.parse(
  fs.readFileSync(tokenPath, 'utf8')
);

const oauthConfig = credentials.installed || credentials.web;

if (!oauthConfig) {
  throw new Error('Invalid credentials.json: OAuth configuration missing.');
}

const auth = new google.auth.OAuth2(
  oauthConfig.client_id,
  oauthConfig.client_secret,
  oauthConfig.redirect_uris?.[0]
);

auth.setCredentials(token);

function saveRefreshedTokens(newTokens: any) {
  const updatedToken = {
    ...token,
    ...newTokens,
    refresh_token: newTokens.refresh_token || token.refresh_token
  };

  fs.writeFileSync(
    tokenPath,
    JSON.stringify(updatedToken, null, 2)
  );
}

function decodeBody(data: string): string {
  return Buffer.from(data, 'base64url').toString('utf8');
}

function extractEmailBody(payload: any): string {
  let body = '';

  if (payload.body?.data) {
    body += decodeBody(payload.body.data);
  }

  if (payload.parts) {
    for (const part of payload.parts) {
      body += '\n' + extractEmailBody(part);
    }
  }

  return body;
}

function cleanEmailBody(body: string): string {
  return body
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function getLatestOTP(
  sender = 'no-reply@theauthorizedpartner.com',
  timeout = 60000,
  afterTimestamp = 0
): Promise<string> {
  console.log('Searching Gmail for signup verification email...');

  if (!token.refresh_token) {
    throw new Error(
      'Refresh token missing. Gmail authentication must be repeated.'
    );
  }

  // Refresh the Gmail access token.
  const refreshed = await auth.refreshAccessToken();

  auth.setCredentials({
    ...token,
    ...refreshed.credentials
  });

  saveRefreshedTokens(refreshed.credentials);

  const gmail = google.gmail({
    version: 'v1',
    auth
  });

  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const response = await gmail.users.messages.list({
      userId: 'me',
      q: `from:${sender} subject:"Signup Confirm OTP" newer_than:2d`,
      maxResults: 10
    });

    const messages = response.data.messages || [];

    const receivedEmails: {
      id: string;
      receivedAt: number;
    }[] = [];

    for (const message of messages) {
      if (!message.id) continue;

      const email = await gmail.users.messages.get({
        userId: 'me',
        id: message.id,
        format: 'full'
      });

      const receivedAt = Number(
        email.data.internalDate || 0
      );

      // Ignore emails received before this signup attempt.
      if (receivedAt < afterTimestamp) {
        continue;
      }

      receivedEmails.push({
        id: message.id,
        receivedAt
      });

      const payload = email.data.payload;

      if (!payload) continue;

      const body = cleanEmailBody(
        extractEmailBody(payload)
      );

      const match = body.match(
        /use the code below\s*[:：]?\s*(?:\D{0,50})?(\d{6})/i
      );

      if (match) {
        console.log('Signup verification OTP found.');
        return match[1];
      }
    }

    if (receivedEmails.length === 0) {
      console.log('Waiting for a new verification email...');
    }

    await new Promise(resolve =>
      setTimeout(resolve, 3000)
    );
  }

  throw new Error(
    'OTP not found in a new signup verification email.'
  );
}