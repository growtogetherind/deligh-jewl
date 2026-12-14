const fs = require('fs');
const crypto = require('crypto');

async function main() {
  const sa = JSON.parse(fs.readFileSync('serviceAccountKey.json', 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/firebase',
    aud: 'https://oauth2.googleapis.com/token',
    exp: now + 3600,
    iat: now
  };

  function base64url(obj) {
    return Buffer.from(JSON.stringify(obj)).toString('base64url');
  }

  const unsignedToken = base64url(header) + '.' + base64url(payload);
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsignedToken);
  const signature = signer.sign(sa.private_key, 'base64url');
  const jwt = unsignedToken + '.' + signature;

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });
  const data = await res.json();
  const token = data.access_token;

  const rulesContent = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`;

  const createRes = await fetch('https://firebaserules.googleapis.com/v1/projects/delightjewellery-bc1e6/rulesets', {
    method: 'POST',
    headers: { 
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      source: {
        files: [{
          name: 'firestore.rules',
          content: rulesContent
        }]
      }
    })
  });
  const newRuleset = await createRes.json();
  console.log('Created ruleset:', newRuleset.name);

  const updateRes = await fetch('https://firebaserules.googleapis.com/v1/projects/delightjewellery-bc1e6/releases/cloud.firestore/default', {
    method: 'PATCH',
    headers: { 
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      release: {
        name: 'projects/delightjewellery-bc1e6/releases/cloud.firestore/default',
        rulesetName: newRuleset.name
      }
    })
  });
  const updateData = await updateRes.json();
  console.log('SUCCESS! Updated firestore release to ruleset:', updateData.rulesetName);
}

main().catch(console.error);

