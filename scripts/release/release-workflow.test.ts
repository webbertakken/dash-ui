// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * Who may publish `@w5-ui/*`: npm believes a build by its repository, its workflow file's name and its
 * environment, never by its branch. So a job that may speak to npm runs from `main` alone, in an
 * environment that accepts nothing else.
 */

const workflows = fileURLToPath(new URL('../../.github/workflows', import.meta.url))
const read = (file: string): string => readFileSync(join(workflows, file), 'utf8')

describe('release workflow', () => {
  it('runs from main alone', () => {
    const release = read('release.yml')

    expect(release).toMatch(/^on:\n {2}push:\n {4}branches: \[main\]\n\n/m)
    expect(release).toMatch(/^ {4}if: github\.ref == 'refs\/heads\/main'$/m)
  })

  it('names the environment that npm asks for', () => {
    expect(read('release.yml')).toMatch(/^ {4}environment:\n {6}name: production\n/m)
  })

  it('leaves the identity of this repository to jobs in an environment', () => {
    const asking = readdirSync(workflows).filter((file) => /id-token:\s*write/.test(read(file)))

    expect(asking).toContain('release.yml')
    expect(asking.filter((file) => !/^ {4}environment:$/m.test(read(file)))).toEqual([])
  })
})
