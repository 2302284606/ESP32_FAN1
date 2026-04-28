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

function getHousesFromStorage() {
  try {
    const data = wxGetStorageSync('houses')
    return Array.isArray(data) ? data : []
  } catch (e) {
    return []
  }
}

function saveHousesToStorage(houses) {
  wxSetStorageSync('houses', JSON.stringify(houses))
}

function checkLoginStatus() {
  const userInfo = wxGetStorageSync('userInfo')
  return userInfo && userInfo.phone ? true : false
}

function initTestData() {
  const data = [
    { _id: '0', title: '房源0', price: '100万' },
    { _id: 1, title: '房源1(数字ID)', price: '200万' },
    { _id: ' 2 ', title: '房源2(带空格)', price: '300万' },
    { _id: '3', title: '房源3', price: '400万' }
  ]
  saveHousesToStorage(data)
  return data
}

function deleteHouse(id) {
  console.log(`\n=== 删除操作开始 ==`)
  console.log(`输入ID: "${id}" (类型: ${typeof id})`)
  
  const isLoggedIn = checkLoginStatus()
  console.log(`登录状态: ${isLoggedIn}`)
  
  if (!isLoggedIn) {
    console.log('❌ 未登录，阻止删除')
    return { success: false, message: '请先登录' }
  }
  
  const normalizedId = String(id).trim()
  console.log(`标准化ID: "${normalizedId}"`)
  
  if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
    console.log('❌ ID无效')
    return { success: false, message: '房源ID无效' }
  }
  
  try {
    let houses = getHousesFromStorage()
    console.log(`删除前房源列表:`, JSON.stringify(houses))
    
    if (!Array.isArray(houses)) {
      houses = []
    }
    
    const initialLength = houses.length
    console.log(`删除前数量: ${initialLength}`)
    
    const filtered = houses.filter(h => {
      if (!h || h._id === undefined || h._id === null) return true
      const houseId = String(h._id).trim()
      const shouldKeep = houseId !== normalizedId
      if (!shouldKeep) {
        console.log(`找到匹配房源: _id="${h._id}" (类型: ${typeof h._id})`)
      }
      return shouldKeep
    })
    
    console.log(`删除后数量: ${filtered.length}`)
    
    if (filtered.length === initialLength) {
      console.log('❌ 未找到匹配的房源')
      return { success: false, message: '未找到该房源' }
    }
    
    saveHousesToStorage(filtered)
    console.log('✅ 删除成功，数据已持久化')
    
    return { success: true, message: '删除成功', count: filtered.length }
  } catch (error) {
    console.error('❌ 删除失败:', error)
    return { success: false, message: '删除失败: ' + error.message }
  }
}

console.log('========== 房源删除功能调试测试 ==========')

let passed = 0
let failed = 0

function test(name, fn, expectedSuccess, expectedMsg) {
  console.log(`\n--- ${name} ---`)
  const result = fn()
  const success = result.success === expectedSuccess && 
                 (!expectedMsg || result.message.includes(expectedMsg))
  if (success) {
    passed++
    console.log(`✅ ${name} 通过`)
  } else {
    failed++
    console.log(`❌ ${name} 失败`)
    console.log(`   预期: success=${expectedSuccess}, msg包含"${expectedMsg}"`)
    console.log(`   实际: success=${result.success}, msg="${result.message}"`)
  }
  return success
}

console.log('\n=== 场景1: 未登录状态测试 ===')
wxRemoveStorageSync('userInfo')
initTestData()
test('未登录尝试删除', () => deleteHouse('0'), false, '请先登录')

console.log('\n=== 场景2: 登录后删除测试 ===')
wxSetStorageSync('userInfo', { phone: '13800138001', name: '管理员' })
initTestData()
test('登录后删除字符串ID', () => deleteHouse('0'), true, '删除成功')

console.log('\n=== 场景3: ID类型不匹配测试 ===')
initTestData()
test('删除数字ID(传入字符串)', () => deleteHouse('1'), true, '删除成功')

console.log('\n=== 场景4: 带空格ID测试 ===')
initTestData()
test('删除带空格ID', () => deleteHouse(' 2 '), true, '删除成功')

console.log('\n=== 场景5: 删除不存在的ID ===')
initTestData()
test('删除不存在的ID', () => deleteHouse('999'), false, '未找到')

console.log('\n=== 场景6: 页面刷新模拟测试 ===')
initTestData()
deleteHouse('3')
const stored = getHousesFromStorage()
if (stored.length === 3) {
  passed++
  console.log('✅ 页面刷新测试通过 - 数据持久化成功')
} else {
  failed++
  console.log('❌ 页面刷新测试失败 - 期望3条，实际' + stored.length + '条')
}

console.log('\n=== 场景7: 空ID测试 ===')
initTestData()
test('空ID处理', () => deleteHouse(''), false, 'ID无效')

console.log('\n=== 场景8: undefined ID测试 ===')
initTestData()
test('undefined ID处理', () => deleteHouse('undefined'), false, 'ID无效')

console.log('\n=== 场景9: 登录状态动态检查 ===')
wxRemoveStorageSync('userInfo')
initTestData()
const result1 = deleteHouse('0')
wxSetStorageSync('userInfo', { phone: '13800138001' })
const result2 = deleteHouse('0')
if (!result1.success && result2.success) {
  passed++
  console.log('✅ 登录状态动态检查通过')
} else {
  failed++
  console.log('❌ 登录状态动态检查失败')
}

console.log('\n========== 测试结果汇总 ==========')
console.log(`通过: ${passed} / ${passed + failed}`)
console.log(`失败: ${failed} / ${passed + failed}`)

if (failed === 0) {
  console.log('\n🎉 所有测试通过！')
  process.exit(0)
} else {
  console.log('\n❌ 部分测试失败，请检查代码逻辑')
  process.exit(1)
}