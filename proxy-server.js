const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Enable CORS for all routes
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
}));

// Store the token in memory (simple solution for local development)
let publicApiToken = null;

// For testing, use the working token from the curl command
const WORKING_TOKEN = 'eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJmcm9udGVuZCIsInR5cGUiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzYwMTk2NDc2LCJleHAiOjIwNzU1NTY0NzZ9.Vr_UFU47hYT4vVyBf51vwGVsb5kYuEunTlvWORB_38AhNXgMOUxpZ8hIfFX2Xe3j37ViI7PSeQM9xUGTGcL_Jw';

// Initialize token endpoint
app.get('/api/init', async (req, res) => {
  try {
    // For testing, use the working token directly
    publicApiToken = WORKING_TOKEN;
    console.log('✅ Using working token from curl:', publicApiToken.substring(0, 50) + '...');
    
    res.json({ 
      success: true, 
      token: publicApiToken, 
      data: 'Using working token from curl command' 
    });
  } catch (error) {
    console.error('Error in /api/init:', error);
    res.status(500).json({ error: error.message });
  }
});

// Proxy all other API requests with the stored token
app.use('/api', createProxyMiddleware({
  target: 'https://backend.zuppstore.tech/zupp/api/v1',
  changeOrigin: true,
  pathRewrite: {
    '^/api': '', // Remove /api prefix
  },
  onProxyReq: (proxyReq, req, res) => {
    console.log('📤 Proxying request:', req.method, req.url, '-> target:', proxyReq.path);
    
    // Add the token as a cookie header
    if (publicApiToken) {
      proxyReq.setHeader('Cookie', `public_api_token=${publicApiToken}`);
      proxyReq.setHeader('X-App-Type', 'shopkeeper');
      console.log('🔐 Added token to proxied request:', proxyReq.path);
      console.log('🍪 Cookie header:', `public_api_token=${publicApiToken.substring(0, 20)}...`);
    } else {
      console.log('❌ No token available for request:', proxyReq.path);
    }
  },
  onProxyRes: (proxyRes, req, res) => {
    console.log('📥 Proxy response:', proxyRes.statusCode, req.url);
    if (proxyRes.statusCode !== 200) {
      console.log('❌ Non-200 response for:', req.url, 'Status:', proxyRes.statusCode);
    }
  },
  onError: (err, req, res) => {
    console.error('💥 Proxy error for', req.url, ':', err.message);
    res.status(500).json({ error: 'Proxy error: ' + err.message });
  },
  logLevel: 'debug'
}));

app.listen(PORT, () => {
  console.log(`🚀 Proxy server running on http://localhost:${PORT}`);
  console.log('📋 Usage:');
  console.log('  1. GET http://localhost:3001/api/init - Initialize token');
  console.log('  2. GET http://localhost:3001/api/shops - Get shops (with token)');
});
