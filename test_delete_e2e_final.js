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

function login(phone, password) {
  if (phone === '1' && password === '1') {
    const userInfo = { phone: '13800138001', name: '管理员' }
    wxSetStorageSync('userInfo', userInfo)
    return true
  }
  return false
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

function deleteHouse(id) {
  const userInfo = wxGetStorageSync('userInfo')
  if (!userInfo || !userInfo.phone) {
    return { success: false, message: '请先登录' }
  }
  
  const normalizedId = String(id).trim()
  
  if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
    return { success: false, message: '房源ID无效' }
  }
  
  try {
    let houses = getHousesFromStorage()
    
    if (!Array.isArray(houses)) {
      houses = []
    }
    
    const initialLength = houses.length
    
    houses = houses.filter(h => {
      if (!h || h._id === undefined || h._id === null) {
        return true
      }
      const houseId = String(h._id).trim()
      return houseId !== normalizedId
    })
    
    if (houses.length === initialLength) {
      return { success: false, message: '未找到该房源' }
    }
    
    saveHousesToStorage(houses)
    
    return { success: true, message: '删除成功', count: houses.length }
  } catch (error) {
    return { success: false, message: '删除失败: ' + error.message }
  }
}

function initTestData() {
  const data = [
    { _id: '0', title: '房源A', price: '100万' },
    { _id: 1, title: '房源B(数字ID)', price: '200万' },
    { _id: ' 2 ', title: '房源C(带空格)', price: '300万' },
    { _id: '3', title: '房源D', price: '400万' }
  ]
  saveHousesToStorage(data)
  return data
}

console.log('========== 房源删除功能端到端测试 ==========')

let passed = 0
let failed = 0

function test(name, fn, expectedSuccess, expectedMsg) {
  console.log(`\n--- ${name} ---`)
  const result = fn()
  const success = result.success === expectedSuccess && 
                 (!expectedMsg || result.message.includes(expectedMsg))
  if (success) {
    passed++
    console.log(`✅ ${name}`)
  } else {
    failed++
    console.log(`❌ ${name}`)
    console.log(`   预期: success=${expectedSuccess}, msg包含"${expectedMsg}"`)
    console.log(`   实际: success=${result.success}, msg="${result.message}"`)
  }
  return success
}

console.log('=== 场景1: 首次进入页面 - 未登录状态 ===')
wxRemoveStorageSync('userInfo')
wxRemoveStorageSync('houses')
initTestData()
test('未登录点击删除', () => deleteHouse('0'), false, '请先登录')

console.log('\n=== 场景2: 登录后删除 ===')
login('1', '1')
const beforeCount = getHousesFromStorage().length
console.log(`登录后房源数量: ${beforeCount}`)
test('登录后删除字符串ID', () => deleteHouse('0'), true, '删除成功')
const afterCount = getHousesFromStorage().length
console.log(`删除后房源数量: ${afterCount}`)

console.log('\n=== 场景3: ID类型不匹配 ===')
initTestData()
test('删除数字ID(传入字符串)', () => deleteHouse('1'), true, '删除成功')

console.log('\n=== 场景4: 带空格的ID ===')
initTestData()
test('删除带空格ID', () => deleteHouse(' 2 '), true, '删除成功')

console.log('\n=== 场景5: 页面刷新/缓存验证 ===')
initTestData()
const initial = getHousesFromStorage().length
deleteHouse('3')
wxSetStorageSync('houses', wxGetStorageSync('houses'))
const afterRefresh = getHousesFromStorage().length
if (initial - afterRefresh === 1) {
  passed++
  console.log('✅ 页面刷新后数据保持一致')
} else {
  failed++
  console.log('❌ 页面刷新后数据不一致')
}

console.log('\n=== 场景6: 连续删除多个房源 ===')
initTestData()
deleteHouse('0')
deleteHouse('1')
const finalCount = getHousesFromStorage().length
if (finalCount === 2) {
  passed++
  console.log('✅ 连续删除多个房源成功')
} else {
  failed++
  console.log('❌ 连续删除失败，期望2条，实际' + finalCount + '条')
}

console.log('\n=== 场景7: 删除不存在的ID ===')
initTestData()
test('删除不存在的ID', () => deleteHouse('999'), false, '未找到')

console.log('\n=== 场景8: 空ID处理 ===')
initTestData()
test('空ID处理', () => deleteHouse(''), false, 'ID无效')

console.log('\n=== 场景9: undefined/null ID处理 ===')
initTestData()
test('undefined ID处理', () => deleteHouse('undefined'), false, 'ID无效')
test('null ID处理', () => deleteHouse('null'), false, 'ID无效')

console.log('\n=== 场景10: 登录状态动态变化 ===')
wxRemoveStorageSync('userInfo')
initTestData()
test('未登录时删除失败', () => deleteHouse('0'), false, '请先登录')
login('1', '1')
test('登录后删除成功', () => deleteHouse('0'), true, '删除成功')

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