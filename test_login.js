function testLoginWithAccount(account, password) {
  console.log(`\n=== 测试登录: 账号="${account}", 密码="${password}" ===`)
  
  if (!account || !account.trim()) {
    console.log('❌ 测试失败: 请输入账号')
    return { success: false, message: '请输入账号' }
  }
  
  if (!password || !password.trim()) {
    console.log('❌ 测试失败: 请输入密码')
    return { success: false, message: '请输入密码' }
  }
  
  const trimmedAccount = account.trim()
  const trimmedPassword = password.trim()
  
  if (trimmedAccount === '账号1' && trimmedPassword === '密码1') {
    const userInfo = {
      phone: '13800138001',
      name: '管理员',
      avatar: '',
      company: '',
      desc: '管理员账号',
      loginTime: new Date().toISOString(),
      role: 'admin'
    }
    console.log('✅ 测试通过: 登录成功')
    console.log('返回用户信息:', JSON.stringify(userInfo, null, 2))
    return { success: true, message: '登录成功', userInfo }
  } else {
    console.log('❌ 测试失败: 账号或密码错误')
    return { success: false, message: '账号或密码错误' }
  }
}

console.log('========== 登录模块自动化测试 ==========')

const testCases = [
  { account: '账号1', password: '密码1', expected: true },
  { account: '账号1 ', password: '密码1', expected: true },
  { account: '账号1', password: '密码1 ', expected: true },
  { account: '账号1', password: '密码2', expected: false },
  { account: '账号2', password: '密码1', expected: false },
  { account: '', password: '密码1', expected: false },
  { account: '账号1', password: '', expected: false },
  { account: '  ', password: '密码1', expected: false },
  { account: '账号1', password: '  ', expected: false },
]

let passed = 0
let failed = 0

testCases.forEach((testCase, index) => {
  const result = testLoginWithAccount(testCase.account, testCase.password)
  if (result.success === testCase.expected) {
    passed++
    console.log(`测试用例 ${index + 1}: ✅ 通过`)
  } else {
    failed++
    console.log(`测试用例 ${index + 1}: ❌ 失败 (预期: ${testCase.expected}, 实际: ${result.success})`)
  }
})

console.log('\n========== 测试结果汇总 ==========')
console.log(`通过: ${passed} / ${testCases.length}`)
console.log(`失败: ${failed} / ${testCases.length}`)

if (failed === 0) {
  console.log('\n🎉 所有测试通过！')
  process.exit(0)
} else {
  console.log('\n❌ 部分测试失败')
  process.exit(1)
}