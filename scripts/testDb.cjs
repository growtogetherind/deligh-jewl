const fs = require('fs');
const crypto = require('crypto');

async function main() {
  const sa = JSON.parse(fs.readFileSync('serviceAccountKey.json', 'utf8'));
  const now = Math.floor(Date.now() / 1000);
  
  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: sa.client_email,
    scope: 'https://www.googleapis.com/auth/cloud-platform https://www.googleapis.com/auth/datastore',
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

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwt
    })
  });
  const tokenData = await tokenRes.json();
  const token = tokenData.access_token;

  // Let's test creating a document in database 'default'
  const postRes = await fetch('https://firestore.googleapis.com/v1/projects/delightjewellery-bc1e6/databases/default/documents/categories?documentId=test', {
    method: 'POST',
    headers: {
      Authorization: 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      fields: {
        name: { stringValue: 'Test Category' }
      }
    })
  });
  console.log('POST status in default:', postRes.status);
  const postData = await postRes.json();
  console.log('POST response:', JSON.stringify(postData, null, 2));
}

main().catch(console.error);

