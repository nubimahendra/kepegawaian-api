const http = require('http');

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/pegawai/dashboard-stats',
    method: 'GET',
};

const req = http.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log(`StatusCode: ${res.statusCode}`);
        if (res.statusCode === 200) {
            console.log("Response Data Length:", data.length);
            console.log("Response Preview:", data.substring(0, 200));
            process.exit(0);
        } else {
            console.error("Request Failed:", data);
            process.exit(1);
        }
    });
});

req.on('error', (error) => {
    console.error(error);
    process.exit(1);
});

req.end();
