#!/usr/bin/env node
/**
 * Test Ceipal Resume Sync
 */

const http = require('http');

function testSync() {
  console.log('\n🧪 Testing Ceipal Resume Sync...\n');

  const postData = JSON.stringify({
    userId: 'default-user'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/ceipal/sync-resumes',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': postData.length
    }
  };

  const req = http.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      console.log('📊 Sync Result:\n');
      try {
        const result = JSON.parse(data);
        console.log(JSON.stringify(result, null, 2));
      } catch {
        console.log(data);
      }
    });
  });

  req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
  });

  req.write(postData);
  req.end();
}

testSync();
