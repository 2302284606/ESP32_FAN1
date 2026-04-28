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

function wxShowToast(options) {
  console.log(`[Toast] ${options.title}`)
}

function wxShowModal(options) {
  console.log(`[Modal] title=${options.title}, content=${options.content}`)
  if (options.success) {
    setTimeout(() => options.success({ confirm: true }), 50)
  }
}

function wxShowLoading(options) {
  console.log(`[Loading] ${options.title}`)
}

function wxHideLoading() {
  console.log('[Loading] hidden')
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

function login() {
  const userInfo = { phone: '13800138001', name: '管理员' }
  wxSetStorageSync('userInfo', userInfo)
  return true
}

let currentHouses = []

function setData(data) {
  if (data.houses !== undefined) {
    currentHouses = data.houses
  }
}

const page = {
  getHousesFromStorage: getHousesFromStorage,
  saveHousesToStorage: saveHousesToStorage,
  setData: setData,
  data: { houses: [] }
}

function deleteHouse(e) {
  const dataset = e.currentTarget?.dataset || {}
  const id = String(dataset.id ?? '')
  
  console.log('deleteHouse called, id:', id)
  
  const userInfo = wxGetStorageSync('userInfo')
  if (!userInfo || !userInfo.phone) {
    console.log('未登录，阻止删除')
    wxShowToast({ title: '请先登录', icon: 'none' })
    return { success: false, message: '请先登录' }
  }
  
  const normalizedId = String(id).trim()
  
  console.log('normalizedId:', normalizedId)
  
  if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
    console.log('ID无效')
    wxShowToast({ title: '房源ID无效', icon: 'none' })
    return { success: false, message: '房源ID无效' }
  }

  return new Promise((resolve) => {
    wxShowModal({
      title: '确认删除',
      content: '确定要删除这个房源吗？',
      confirmColor: '#F44336',
      success: (res) => {
        if (res.confirm) {
          wxShowLoading({ title: '删除中...' })
          performDelete.call(page, normalizedId).then(resolve)
        } else {
          resolve({ success: false, message: '操作取消' })
        }
      },
      fail: () => {
        wxShowToast({ title: '操作取消', icon: 'none' })
        resolve({ success: false, message: '操作取消' })
      }
    })
  })
}

async function performDelete(normalizedId) {
  try {
    let houses = this.getHousesFromStorage()
    
    if (!Array.isArray(houses)) {
      houses = []
    }
    
    const initialLength = houses.length
    console.log('删除前房源数量:', initialLength)
    console.log('要删除的ID:', normalizedId)
    
    const filteredHouses = houses.filter((h) => {
      if (!h || h._id === undefined || h._id === null) {
        return true
      }
      const houseId = String(h._id).trim()
      return houseId !== normalizedId
    })
    
    console.log('删除后房源数量:', filteredHouses.length)
    
    if (filteredHouses.length === initialLength) {
      wxHideLoading()
      wxShowToast({ title: '未找到该房源', icon: 'none' })
      return { success: false, message: '未找到该房源' }
    }
    
    this.saveHousesToStorage(filteredHouses)
    
    this.setData({ houses: filteredHouses })
    wxHideLoading()
    wxShowToast({ title: '删除成功', icon: 'success' })
    console.log('列表已更新')
    
    return { success: true, message: '删除成功', count: filteredHouses.length }
  } catch (error) {
    wxHideLoading()
    console.error('删除房源失败:', error)
    wxShowToast({ title: '删除失败，请重试', icon: 'none' })
    return { success: false, message: '删除失败: ' + error.message }
  }
}

console.log('========== 房源删除功能完整测试 ==========')

let passed = 0
let failed = 0

function test(name, fn) {
  console.log(`\n--- ${name} ---`)
  return fn().then((result) => {
    if (result.success) {
      passed++
      console.log(`✅ ${name}`)
    } else {
      failed++
      console.log(`❌ ${name}: ${result.message}`)
    }
    return result
  }).catch((err) => {
    failed++
    console.log(`❌ ${name}: ${err.message || err}`)
    return { success: false }
  })
}

async function runTests() {
  console.log('=== 场景1: 未登录状态删除 ===')
  wxRemoveStorageSync('userInfo')
  wxRemoveStorageSync('houses')
  initTestData()
  
  await test('未登录点击删除', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: '0' } } })
    return result instanceof Promise ? await result : result
  })

  console.log('\n=== 场景2: 登录后删除字符串ID ===')
  login()
  initTestData()
  const beforeCount1 = getHousesFromStorage().length
  
  await test('删除字符串ID房源', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: '0' } } })
    return result instanceof Promise ? await result : result
  })
  
  const afterCount1 = getHousesFromStorage().length
  if (afterCount1 === beforeCount1 - 1) {
    passed++
    console.log('✅ 删除后数量正确')
  } else {
    failed++
    console.log('❌ 删除后数量不正确')
  }

  console.log('\n=== 场景3: 删除数字ID ===')
  initTestData()
  
  await test('删除数字ID房源', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: '1' } } })
    return result instanceof Promise ? await result : result
  })

  console.log('\n=== 场景4: 删除带空格ID ===')
  initTestData()
  
  await test('删除带空格ID房源', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: ' 2 ' } } })
    return result instanceof Promise ? await result : result
  })

  console.log('\n=== 场景5: 数据持久化验证 ===')
  initTestData()
  const initial = getHousesFromStorage().length
  
  await test('删除后数据持久化', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: '3' } } })
    return result instanceof Promise ? await result : result
  })
  
  const stored = getHousesFromStorage()
  const displayed = currentHouses
  if (stored.length === displayed.length && stored.length === initial - 1) {
    passed++
    console.log('✅ 数据持久化成功')
  } else {
    failed++
    console.log('❌ 数据持久化失败')
  }

  console.log('\n=== 场景6: 页面刷新验证 ===')
  initTestData()
  
  await test('删除后模拟页面刷新', async () => {
    await deleteHouse({ currentTarget: { dataset: { id: '0' } } })
    page.data.houses = getHousesFromStorage()
    if (page.data.houses.length === 3) {
      return { success: true, message: '刷新后数据一致' }
    }
    return { success: false, message: '刷新后数据不一致' }
  })

  console.log('\n=== 场景7: 删除不存在的ID ===')
  initTestData()
  
  await test('删除不存在的ID', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: '999' } } })
    return result instanceof Promise ? await result : result
  })

  console.log('\n=== 场景8: 空ID处理 ===')
  initTestData()
  
  await test('空ID处理', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: '' } } })
    return result instanceof Promise ? await result : result
  })

  console.log('\n=== 场景9: 登录状态动态变化 ===')
  wxRemoveStorageSync('userInfo')
  initTestData()
  
  await test('未登录时删除失败', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: '0' } } })
    return result instanceof Promise ? await result : result
  })
  
  login()
  
  await test('登录后删除成功', async () => {
    const result = deleteHouse({ currentTarget: { dataset: { id: '0' } } })
    return result instanceof Promise ? await result : result
  })

  console.log('\n=== 场景10: 连续删除多个房源 ===')
  initTestData()
  
  await deleteHouse({ currentTarget: { dataset: { id: '0' } } })
  await deleteHouse({ currentTarget: { dataset: { id: '1' } } })
  
  const finalCount = getHousesFromStorage().length
  if (finalCount === 2) {
    passed++
    console.log('✅ 连续删除多个房源成功')
  } else {
    failed++
    console.log('❌ 连续删除失败，期望2条，实际' + finalCount + '条')
  }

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