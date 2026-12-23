// Dev-server proxy: during `ng serve`, any request whose path starts with one of
// the "context" entries is forwarded to the ASP.NET Core server instead of Angular.
// This avoids CORS problems and lets the client use relative URLs like '/weatherforecast'.
const { env } = require('process');

const target = env.ASPNETCORE_HTTPS_PORT
  ? `https://localhost:${env.ASPNETCORE_HTTPS_PORT}`
  : env.ASPNETCORE_URLS
    ? env.ASPNETCORE_URLS.split(';')[0]
    : 'https://localhost:7171'; // matches launchSettings.json "https" profile

const PROXY_CONFIG = [
  {
    context: ['/weatherforecast', '/api'],
    target,
    secure: false, // accept the self-signed ASP.NET Core dev certificate
  },
];

module.exports = PROXY_CONFIG;
