import type {Metadata} from 'next';
import type {ReactNode} from 'react';
import '../../apps/studio/app/globals.css';
export const metadata:Metadata={title:'ContentForge Playground',description:'Visual website builder – public development preview',robots:{index:false,follow:false}};
export default function Layout({children}:{children:ReactNode}){return <html lang="de"><body>{children}</body></html>;}
