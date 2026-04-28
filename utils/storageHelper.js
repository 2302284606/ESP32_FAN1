const { readFile, writeFile, ensureFileExists, appendFile } = require('./fileManager')

const CONFIG_FILE = 'app_config.json'
const LOG_FILE = 'app_log.txt'

const DEFAULT_CONFIG = {
  version: '1.0.0',
  theme: 'light',
  autoUpdate: true,
  cacheEnabled: true,
  lastUpdate: ''
}

async function getConfig() {
  try {
    await ensureFileExists(CONFIG_FILE, JSON.stringify(DEFAULT_CONFIG))
    const config = await readFile(CONFIG_FILE)
    return { ...DEFAULT_CONFIG, ...config }
  } catch (e) {
    console.warn('Failed to read config, using default:', e)
    return { ...DEFAULT_CONFIG }
  }
}

async function saveConfig(config) {
  try {
    const fullConfig = { ...DEFAULT_CONFIG, ...config, lastUpdate: new Date().toISOString() }
    await writeFile(CONFIG_FILE, fullConfig)
    return true
  } catch (e) {
    console.error('Failed to save config:', e)
    return false
  }
}

async function log(message, level = 'INFO') {
  try {
    const logEntry = `${new Date().toISOString()} [${level}] ${message}\n`
    await appendFile(LOG_FILE, logEntry)
  } catch (e) {
    console.warn('Failed to write log:', e)
  }
}

async function getLogs() {
  try {
    return await readFile(LOG_FILE, '')
  } catch (e) {
    console.warn('Failed to read logs:', e)
    return ''
  }
}

module.exports = {
  getConfig,
  saveConfig,
  log,
  getLogs,
  CONFIG_FILE,
  LOG_FILE
}