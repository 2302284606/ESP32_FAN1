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

function resetMockFiles() {
  mockFiles = {}
}

function mockReadFile(options) {
  setTimeout(() => {
    if (mockFiles[options.filePath]) {
      options.success({ data: mockFiles[options.filePath] })
    } else {
      options.fail({ errMsg: 'file not found' })
    }
  }, 50)
}

function mockWriteFile(options) {
  setTimeout(() => {
    mockFiles[options.filePath] = options.data
    options.success()
  }, 50)
}

function mockAppendFile(options) {
  setTimeout(() => {
    if (!mockFiles[options.filePath]) {
      mockFiles[options.filePath] = ''
    }
    mockFiles[options.filePath] += options.data
    options.success()
  }, 50)
}

function mockAccess(options) {
  setTimeout(() => {
    if (mockFiles[options.path]) {
      options.success()
    } else {
      options.fail({ errMsg: 'no such file or directory' })
    }
  }, 50)
}

function mockUnlink(options) {
  setTimeout(() => {
    delete mockFiles[options.filePath]
    options.success()
  }, 50)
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

const { readFile, writeFile, ensureFileExists, appendFile, deleteFile, getFilePath } = require('./utils/fileManager')

console.log('========== 文件管理器测试 ==========')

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
  await test('测试1: 文件不存在时自动创建', async () => {
    mockFiles = {}
    const data = await readFile('test_config.json', '{"default": true}')
    if (data.default === true) return true
    return `期望 {default: true}, 实际: ${JSON.stringify(data)}`
  })

  await test('测试2: 文件存在时正确读取', async () => {
    mockFiles['/mock/user/data/existing.json'] = '{"exists": true, "value": 123}'
    const data = await readFile('existing.json')
    if (data.exists && data.value === 123) return true
    return `期望 {exists: true, value: 123}, 实际: ${JSON.stringify(data)}`
  })

  await test('测试3: 写入文件后读取验证', async () => {
    mockFiles = {}
    const testData = { name: 'test', count: 5 }
    await writeFile('write_test.json', testData)
    const readBack = await readFile('write_test.json')
    if (readBack.name === 'test' && readBack.count === 5) return true
    return `写入和读取不一致: ${JSON.stringify(readBack)}`
  })

  await test('测试4: 确保文件存在', async () => {
    mockFiles = {}
    await ensureFileExists('ensure_test.json', '{"initialized": true}')
    const data = await readFile('ensure_test.json')
    if (data.initialized === true) return true
    return `文件未正确创建: ${JSON.stringify(data)}`
  })

  await test('测试5: 追加内容到文件', async () => {
    mockFiles = {}
    await appendFile('log.txt', '第一行\n')
    await appendFile('log.txt', '第二行\n')
    const content = await readFile('log.txt')
    if (content.includes('第一行') && content.includes('第二行')) return true
    return `追加内容不正确: ${content}`
  })

  await test('测试6: 删除文件', async () => {
    mockFiles['/mock/user/data/delete_me.json'] = '{"toDelete": true}'
    await deleteFile('delete_me.json')
    const exists = Object.keys(mockFiles).includes('/mock/user/data/delete_me.json')
    if (!exists) return true
    return '文件未被删除'
  })

  await test('测试7: 读取写入顺序保证', async () => {
    mockFiles = {}
    await writeFile('order_test.json', { step: 1 })
    await writeFile('order_test.json', { step: 2 })
    const result = await readFile('order_test.json')
    if (result.step === 2) return true
    return `顺序错误，期望 step=2, 实际: ${result.step}`
  })

  await test('测试8: JSON解析失败返回原始内容', async () => {
    mockFiles['/mock/user/data/invalid.json'] = 'not valid json'
    const content = await readFile('invalid.json')
    if (content === 'not valid json') return true
    return `期望原始字符串，实际: ${typeof content}`
  })

  await test('测试9: 空文件处理', async () => {
    mockFiles['/mock/user/data/empty.json'] = ''
    const data = await readFile('empty.json', '{"default": true}')
    if (data.default === true) return true
    return `空文件未使用默认值: ${JSON.stringify(data)}`
  })

  await test('测试10: 错误不阻塞程序', async () => {
    mockFiles = {}
    try {
      await deleteFile('non_existent.json')
      await writeFile('error_test.json', { success: true })
      const data = await readFile('error_test.json')
      if (data.success === true) return true
    } catch (e) {
      return `程序被错误阻塞: ${e}`
    }
    return '测试未完成'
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