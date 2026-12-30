/** What one session remembers. */
export type Session = {
  domain: string | null
  /** The person said no: stay quiet until `/lens on`. */
  isQuiet: boolean
  project: string
  facts: { [id: string]: string }
  settled: string[]
  last: { original: string; refined: string } | null
  /** What happened to the line before this one. */
  why?: string
}

declare module 'claude-code' {
  interface PluginState {
    'prompt-lens': { session: Session }
  }
}
