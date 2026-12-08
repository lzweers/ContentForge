import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { AuthGate } from './auth-gate';
export const metadata:Metadata={title:'ContentForge Studio',description:'Visual web development — local alpha'};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="de"><body><AuthGate>{children}</AuthGate></body></html>;}
