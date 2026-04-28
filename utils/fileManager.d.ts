declare module 'fileManager' {
  export function readFile(fileName: string, defaultContent?: string): Promise<any>
  export function writeFile(fileName: string, content: any): Promise<void>
  export function ensureFileExists(fileName: string, defaultContent?: string): Promise<void>
  export function appendFile(fileName: string, content: string): Promise<void>
  export function deleteFile(fileName: string): Promise<void>
  export function getFilePath(fileName: string): string
}