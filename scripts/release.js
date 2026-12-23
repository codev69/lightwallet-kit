import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../', import.meta.url))
process.env.TZ = 'UTC'
const run = (command) => execSync(command, { cwd, stdio: 'inherit' })
const read = (command) => execSync(command, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd()
const attempt = (command) => {
  try {
    return read(command)
  } catch {
    return null
  }
}
const stop = (message) => {
  console.error(`\nRelease stopped: ${message}`)
  process.exit(1)
}

const { name, version } = JSON.parse(readFileSync(`${cwd}package.json`, 'utf8'))
const tag = `v${version}`
const hasGitHub = Boolean(attempt('git remote get-url origin'))
const releaseFiles = /^(dist\/|package\.json$|CHANGELOG\.md$)/

if (!/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(version)) stop(`"${version}" in package.json is not a valid version.`)
if (read('git branch --show-current') !== 'main') stop('switch to the main branch first.')
if (!readFileSync(`${cwd}CHANGELOG.md`, 'utf8').split(/\r?\n/).includes(`## ${version}`)) {
  stop(`add "## ${version}" to CHANGELOG.md.`)
}
const unsaved = read('git status --porcelain -uall')
  .split('\n')
  .filter((line) => line && !releaseFiles.test(line.slice(3)))
if (unsaved.length > 0) stop(`commit these files first:\n${unsaved.join('\n')}`)
if (!attempt('npm whoami')) stop('run npm login first.')

run('pnpm bundle')

run('git add -A -- dist package.json CHANGELOG.md')
if (read('git diff --cached --name-only')) run(`git commit -m "Release ${version}"`)

const tagged = attempt(`git rev-list -n 1 ${tag}`)
if (!tagged) run(`git tag ${tag}`)
else if (tagged !== read('git rev-parse HEAD')) stop(`${tag} exists already. Raise the version in package.json.`)

if (attempt(`npm view ${name}@${version} version`)) console.log(`\n${name}@${version} is already on npm`)
else run('npm publish')

if (hasGitHub) run(`git push origin main ${tag}`)
console.log(`\nReleased ${name} ${version} on npm${hasGitHub ? ' and GitHub' : ''}.`)
