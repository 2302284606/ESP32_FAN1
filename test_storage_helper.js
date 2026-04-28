const localStorage = {}

function wxSetStorageSync(key, value) {
  localStorage[key] = typeof value === 'object' ? JSON.stringify(value) : value
}

function wxGetStorageSync(key) {
  const value = localStorage[key]
  try {
    return JSON.parse(value)
  } catch {
    return value
  }
}

let mockFiles = {}

function mockReadFile(options) {
  setTimeout(() => {
    if (mockFiles[options.filePath]) {
      options.success({ data: mockFiles[options.filePath] })
    } else {
      options.fail({ errMsg: 'file not found' })
    }
  }, 30)
}

function mockWriteFile(options) {
  setTimeout(() => {
    mockFiles[options.filePath] = options.data
    options.success()
  }, 30)
}

function mockAppendFile(options) {
  setTimeout(() => {
    if (!mockFiles[options.filePath]) {
      mockFiles[options.filePath] = ''
    }
    mockFiles[options.filePath] += options.data
    options.success()
  }, 30)
}

function mockAccess(options) {
  setTimeout(() => {
    if (mockFiles[options.path]) {
      options.success()
    } else {
      options.fail({ errMsg: 'no such file or directory' })
    }
  }, 30)
}

function mockUnlink(options) {
  setTimeout(() => {
    delete mockFiles[options.filePath]
    options.success()
  }, 30)
}

const mockFsManager = {
  readFile: mockReadFile,
  writeFile: mockWriteFile,
  appendFile: mockAppendFile,
  access: mockAccess,
  unlink: mockUnlink
}

global.wx = {
  env: { USER_DATA_PATH: '/mock/user/data' },
  getFileSystemManager: () => mockFsManager,
  setStorageSync: wxSetStorageSync,
  getStorageSync: wxGetStorageSync
}

const { getConfig, saveConfig, log, getLogs } = require('./utils/storageHelper')

console.log('========== Storage Helper 测试 ==========')

let passed = 0
let failed = 0

function test(name, fn) {
  console.log(`\n--- ${name} ---`)
  return fn().then((result) => {
    if (result === true || result === undefined) {
      passed++
      console.log(`✅ ${name}`)
    } else {
      failed++
      console.log(`❌ ${name}: ${result}`)
    }
  }).catch((err) => {
    failed++
    console.log(`❌ ${name}: ${err.message || err}`)
  })
}

async function runTests() {
  mockFiles = {}

  await test('测试1: 获取默认配置', async () => {
    const config = await getConfig()
    if (config.version === '1.0.0' && config.theme === 'light') return true
    return `配置不匹配: ${JSON.stringify(config)}`
  })

  await test('测试2: 保存配置', async () => {
    const result = await saveConfig({ theme: 'dark', custom: 'value' })
    if (result === true) return true
    return '保存失败'
  })

  await test('测试3: 获取更新后的配置', async () => {
    const config = await getConfig()
    if (config.theme === 'dark' && config.custom === 'value') return true
    return `配置未更新: ${JSON.stringify(config)}`
  })

  await test('测试4: 写入日志', async () => {
    await log('Test log message', 'DEBUG')
    const logs = await getLogs()
    if (logs.includes('Test log message') && logs.includes('[DEBUG]')) return true
    return `日志未写入: ${logs}`
  })

  await test('测试5: 追加多条日志', async () => {
    await log('First log', 'INFO')
    await log('Second log', 'ERROR')
    const logs = await getLogs()
    if (logs.includes('First log') && logs.includes('Second log')) return true
    return `日志不完整: ${logs}`
  })

  await test('测试6: 配置合并正确', async () => {
    mockFiles = {}
    const config = await getConfig()
    if (config.autoUpdate === true && config.cacheEnabled === true) return true
    return `默认值未合并: ${JSON.stringify(config)}`
  })

  console.log('\n========== 测试结果汇总 ==========')
  console.log(`通过: ${passed} / ${passed + failed}`)
  console.log(`失败: ${failed} / ${passed + failed}`)

  if (failed === 0) {
    console.log('\n🎉 所有测试通过！')
    process.exit(0)
  } else {
    console.log('\n❌ 部分测试失败')
    process.exit(1)
  }
}

runTests()