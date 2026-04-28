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
  
  if (!id || id === 'undefined' || id === 'null') {
    return { success: false, message: '房源ID无效' }
  }
  
  try {
    let houses = getHousesFromStorage()
    
    if (!Array.isArray(houses)) {
      houses = []
    }
    
    const initialLength = houses.length
    houses = houses.filter(h => String(h && h._id) !== String(id))
    
    if (houses.length === initialLength) {
      return { success: false, message: '未找到该房源' }
    }
    
    saveHousesToStorage(houses)
    
    return { success: true, message: '删除成功', count: houses.length }
  } catch (error) {
    return { success: false, message: '删除失败: ' + error.message }
  }
}

console.log('========== 房源删除功能完整测试 ==========')

let passed = 0
let failed = 0

function initData() {
  const data = [
    { _id: '0', title: '房源A', price: '100万' },
    { _id: '1', title: '房源B', price: '200万' },
    { _id: '2', title: '房源C', price: '300万' }
  ]
  saveHousesToStorage(data)
  return data
}

function test(name, fn, expectedSuccess) {
  try {
    const result = fn()
    if (result.success === expectedSuccess) {
      passed++
      console.log(`✅ ${name}`)
    } else {
      failed++
      console.log(`❌ ${name} (预期: ${expectedSuccess}, 实际: ${result.success}, 消息: ${result.message})`)
    }
  } catch (e) {
    failed++
    console.log(`❌ ${name} (异常: ${e.message})`)
  }
}

console.log('\n--- 场景1: 用户未登录尝试删除 ---')
wxRemoveStorageSync('userInfo')
initData()
test('未登录状态删除', () => deleteHouse('1'), false)

console.log('\n--- 场景2: 用户登录后删除 ---')
login('1', '1')
initData()
const beforeCount = getHousesFromStorage().length
console.log(`删除前房源数量: ${beforeCount}`)
test('登录后删除存在的房源', () => deleteHouse('1'), true)
const afterCount = getHousesFromStorage().length
console.log(`删除后房源数量: ${afterCount}`)

console.log('\n--- 场景3: 验证数据持久化 ---')
initData()
const result = deleteHouse('0')
if (result.success && getHousesFromStorage().length === 2) {
  passed++
  console.log('✅ 数据持久化验证')
} else {
  failed++
  console.log('❌ 数据持久化验证')
}

console.log('\n--- 场景4: 删除不存在的房源 ---')
initData()
test('删除不存在的房源', () => deleteHouse('999'), false)

console.log('\n--- 场景5: 删除后列表刷新验证 ---')
initData()
const housesBefore = [...getHousesFromStorage()]
deleteHouse('1')
const housesAfter = getHousesFromStorage()
const deletedHouse = housesBefore.find(h => h._id === '1')
const stillExists = housesAfter.find(h => h._id === '1')
if (deletedHouse && !stillExists) {
  passed++
  console.log('✅ 删除后列表刷新验证')
} else {
  failed++
  console.log('❌ 删除后列表刷新验证')
}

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