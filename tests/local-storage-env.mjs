// Never target a real bucket from the automated test suite.
process.env.CF_MEDIA_MODE='local';

process.env.CF_DEPLOYMENT='local';
