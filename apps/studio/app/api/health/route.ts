import {readiness} from '../../../server/readiness.ts';
export const runtime='nodejs';
export const dynamic='force-dynamic';
// No environment details, version, user or database identifiers in public responses.
export async function GET(){let ok=false;try{await readiness();ok=true;}catch{/* fail closed */}return Response.json({status:ok?'ready':'unavailable'},{status:ok?200:503,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
