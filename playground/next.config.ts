import type {NextConfig} from 'next';
const config:NextConfig={output:'export',transpilePackages:['@contentforge/document','@contentforge/renderer'],devIndicators:false,poweredByHeader:false};
export default config;
