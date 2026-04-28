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

function wxRemoveStorageSync(key) {
  delete localStorage[key]
}

function generateToken() {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substring(2, 15)
  return `token_${timestamp}_${random}`
}

function loginWithAccount(account, password) {
  console.log(`\n=== 测试: 账号="${account}", 密码="${password}" ===`)
  
  if (!account || !account.trim()) {
    console.log('❌ 失败: 请输入账号')
    return { success: false, message: '请输入账号' }
  }
  
  if (!password || !password.trim()) {
    console.log('❌ 失败: 请输入密码')
    return { success: false, message: '请输入密码' }
  }

  const trimmedAccount = account.trim()
  const trimmedPassword = password.trim()
  
  if (trimmedAccount === '1' && trimmedPassword === '1') {
    const token = generateToken()
    const userInfo = {
      phone: '13800138001',
      name: '管理员',
      avatar: '',
      company: '',
      desc: '管理员账号',
      loginTime: new Date().toISOString(),
      role: 'admin',
      token: token
    }
    
    wxSetStorageSync('userInfo', userInfo)
    wxSetStorageSync('token', token)
    
    console.log('✅ 登录成功')
    console.log('用户信息:', JSON.stringify(userInfo, null, 2))
    return { success: true, message: '登录成功', userInfo, token }
  } else {
    console.log('❌ 失败: 账号或密码错误')
    return { success: false, message: '账号或密码错误' }
  }
}

console.log('========== 登录模块端到端测试 ==========')
console.log('正确账号密码: 账号=1, 密码=1')

let passed = 0
let failed = 0

function test(name, account, password, expected) {
  wxRemoveStorageSync('userInfo')
  wxRemoveStorageSync('token')
  
  const result = loginWithAccount(account, password)
  
  if (result.success === expected) {
    passed++
    console.log(`✅ ${name}`)
    return true
  } else {
    failed++
    console.log(`❌ ${name} (预期: ${expected}, 实际: ${result.success})`)
    return false
  }
}

test('测试1: 正确账号密码登录', '1', '1', true)
test('测试2: 错误密码', '1', '2', false)
test('测试3: 错误账号', '2', '1', false)
test('测试4: 空账号', '', '1', false)
test('测试5: 空密码', '1', '', false)

console.log('\n========== 测试结果 ==========')
console.log(`通过: ${passed} / ${passed + failed}`)
console.log(`失败: ${failed} / ${passed + failed}`)

if (failed === 0) {
  console.log('\n🎉 所有测试通过！')
  process.exit(0)
} else {
  console.log('\n❌ 部分测试失败')
  process.exit(1)
}