const http = require('http');
const fs = require('fs');
const path = require('path');
const PORT = 3000;

const server = http.createServer((req, res) => {
  if (req.method === 'GET') {
    // serve static files (html, css)
    let filePath = '.' + req.url;
    if (filePath === './') filePath = './signup.html';

    const extname = path.extname(filePath);
    const contentType = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'text/javascript'
    }[extname] || 'text/plain';

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(404);
        res.end('File not found');
      } else {
        res.writeHead(200, { 'Content-Type': contentType });
        res.end(content);
      }
    });
  } else if (req.method === 'POST' && req.url === '/signup') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', () => {
      const params = new URLSearchParams(body);
      const user = {
        email: params.get('email'),
        username: params.get('username'),
        password: params.get('password')
      };

      // read and update users.json
      fs.readFile('users.json', (err, data) => {
        const users = JSON.parse(data);
        users.push(user);
        fs.writeFile('users.json', JSON.stringify(users, null, 2), () => {
          res.writeHead(302, { Location: '/login.html' });
          res.end();
        });
      });
    });
  } else if (req.method === 'POST' && req.url === '/login') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', () => {
      const params = new URLSearchParams(body);
      const username = params.get('username');
      const password = params.get('password');

      fs.readFile('users.json', (err, data) => {
        const users = JSON.parse(data);
        const found = users.find(u => u.username === username && u.password === password);
        if (found) {
          res.writeHead(302, {
            'Set-Cookie': `loggedIn=true; HttpOnly`,
            'Location': '/page2.html'
          });
          res.end();
        } else {
          res.writeHead(401);
          res.end('Invalid username or password');
        }
      });
    });
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
