// Creates (if missing) the HTTPS dev certificate files that `ng serve --ssl` needs,
// by asking the .NET SDK to export its dev certificate. Runs automatically via the
// "prestart" npm script.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const baseFolder =
  process.env.APPDATA !== undefined && process.env.APPDATA !== ''
    ? `${process.env.APPDATA}/ASP.NET/https`
    : `${process.env.HOME}/.aspnet/https`;

const certificateName = process.env.npm_package_name;
if (!certificateName) {
  console.error('Invalid certificate name. Run this script through npm (npm start).');
  process.exit(-1);
}

const certFilePath = path.join(baseFolder, `${certificateName}.pem`);
const keyFilePath = path.join(baseFolder, `${certificateName}.key`);

if (!fs.existsSync(baseFolder)) {
  fs.mkdirSync(baseFolder, { recursive: true });
}

if (!fs.existsSync(certFilePath) || !fs.existsSync(keyFilePath)) {
  const result = spawnSync(
    'dotnet',
    ['dev-certs', 'https', '--export-path', certFilePath, '--format', 'Pem', '--no-password'],
    { stdio: 'inherit' },
  );
  if (result.status !== 0) {
    console.error('Could not create the certificate. Try: dotnet dev-certs https --trust');
    process.exit(result.status ?? 1);
  }
}
