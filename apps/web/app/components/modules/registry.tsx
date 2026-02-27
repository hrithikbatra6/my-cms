/* eslint-disable @typescript-eslint/no-explicit-any */
import { RichTextModule } from './RichTextModule'

// This is the master map — module type string → React component
// Every new module type gets one entry here
export const moduleRegistry: Record<string, React.ComponentType<{ config: any }>> = {
  RichText: RichTextModule,
}