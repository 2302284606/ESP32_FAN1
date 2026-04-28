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

function deleteHouse(id, isLoggedIn = true) {
  console.log(`\n删除操作: id=${id}, isLoggedIn=${isLoggedIn}`)
  
  if (!isLoggedIn) {
    console.log('❌ 未登录状态')
    return { success: false, message: '请先登录' }
  }
  
  if (!id || id === 'undefined' || id === 'null') {
    console.log('❌ 房源ID无效')
    return { success: false, message: '房源ID无效' }
  }
  
  try {
    let houses = getHousesFromStorage()
    
    if (!Array.isArray(houses)) {
      houses = []
    }
    
    const initialLength = houses.length
    console.log(`删除前房源数量: ${initialLength}`)
    console.log(`要删除的ID: ${id}`)
    
    houses = houses.filter(h => {
      const houseId = String(h && h._id)
      const match = houseId !== id
      if (!match) {
        console.log('找到匹配的房源:', h)
      }
      return match
    })
    
    console.log(`删除后房源数量: ${houses.length}`)
    
    if (houses.length === initialLength) {
      return { success: false, message: '未找到该房源' }
    }
    
    saveHousesToStorage(houses)
    
    return { success: true, message: '删除成功', count: houses.length }
  } catch (error) {
    console.error('删除失败:', error)
    return { success: false, message: '删除失败: ' + error.message }
  }
}

console.log('========== 房源删除功能端到端测试 ==========')

let passed = 0
let failed = 0

function initTestData() {
  const data = [
    { _id: '0', title: '房源1', price: '100万' },
    { _id: '1', title: '房源2', price: '200万' },
    { _id: '2', title: '房源3', price: '300万' }
  ]
  saveHousesToStorage(data)
  return data
}

function test(name, id, isLoggedIn, expectedSuccess, expectedMessage) {
  wxRemoveStorageSync('houses')
  wxRemoveStorageSync('userInfo')
  
  if (isLoggedIn) {
    wxSetStorageSync('userInfo', JSON.stringify({ phone: '13800138001' }))
  }
  
  initTestData()
  
  const result = deleteHouse(id, isLoggedIn)
  
  const success = result.success === expectedSuccess && 
                  (expectedMessage === undefined || result.message.includes(expectedMessage))
  
  if (success) {
    passed++
    console.log(`✅ ${name}`)
  } else {
    failed++
    console.log(`❌ ${name}`)
    console.log(`   预期: success=${expectedSuccess}, message包含"${expectedMessage}"`)
    console.log(`   实际: success=${result.success}, message="${result.message}"`)
  }
  
  return success
}

test('测试1: 未登录状态删除', '1', false, false, '请先登录')
test('测试2: 空ID处理', '', true, false, '房源ID无效')
test('测试3: undefined ID处理', 'undefined', true, false, '房源ID无效')
test('测试4: 删除存在的房源', '1', true, true, '删除成功')
test('测试5: 删除不存在的房源', '999', true, false, '未找到该房源')

console.log('\n测试6: 数据持久化验证')
wxRemoveStorageSync('houses')
initTestData()
const result6 = deleteHouse('0', true)
if (result6.success) {
  const stored = getHousesFromStorage()
  if (stored.length === 2) {
    passed++
    console.log('✅ 测试6: 数据持久化验证')
  } else {
    failed++
    console.log('❌ 测试6: 数据持久化验证 (存储数量: ' + stored.length + ')')
  }
} else {
  failed++
  console.log('❌ 测试6: 数据持久化验证')
}

console.log('\n测试7: ID类型不匹配处理')
wxRemoveStorageSync('houses')
wxSetStorageSync('houses', JSON.stringify([
  { _id: 0, title: '数字ID' },
  { _id: '0', title: '字符串ID' }
]))
const result7 = deleteHouse('0', true)
const stored7 = getHousesFromStorage()
if (result7.success && stored7.length === 0) {
  passed++
  console.log('✅ 测试7: ID类型不匹配处理')
} else {
  failed++
  console.log('❌ 测试7: ID类型不匹配处理')
  console.log('   删除后剩余数量: ' + stored7.length)
}

console.log('\n测试8: 空列表处理')
wxRemoveStorageSync('houses')
wxSetStorageSync('houses', JSON.stringify([]))
const result8 = deleteHouse('1', true)
if (!result8.success && result8.message === '未找到该房源') {
  passed++
  console.log('✅ 测试8: 空列表处理')
} else {
  failed++
  console.log('❌ 测试8: 空列表处理')
}

console.log('\n测试9: 异常数据处理')
wxRemoveStorageSync('houses')
wxSetStorageSync('houses', 'invalid json')
const result9 = deleteHouse('1', true)
if (!result9.success) {
  passed++
  console.log('✅ 测试9: 异常数据处理')
} else {
  failed++
  console.log('❌ 测试9: 异常数据处理')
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