import {randomBytes} from 'node:crypto';
console.log('Staging access key (store in a password manager; do not commit or share publicly):');
console.log(randomBytes(32).toString('base64url'));
