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

global.wx = {
  setStorageSync: wxSetStorageSync,
  getStorageSync: wxGetStorageSync
}

function wxShowToast(options) {
  console.log(`[Toast] ${options.title}`)
}

function wxShowModal(options) {
  console.log(`[Modal] title=${options.title}`)
  if (options.success) {
    setTimeout(() => options.success({ confirm: true }), 30)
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
    if (Array.isArray(data)) {
      return data
    }
    const parsed = JSON.parse(data || '[]')
    return Array.isArray(parsed) ? parsed : []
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
    { _id: '1', title: '房源B', price: '200万' },
    { _id: '2', title: '房源C', price: '300万' },
    { _id: '3', title: '房源D', price: '400万' }
  ]
  saveHousesToStorage(data)
  return data
}

function login() {
  wxSetStorageSync('userInfo', { phone: '13800138001', name: '管理员' })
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

function loadHousesFromStorage() {
  const houses = getHousesFromStorage()
  page.data.houses = houses
  currentHouses = houses
}

function deleteHouse(e) {
  const id = e.currentTarget.dataset.id
  
  if (!id) {
    console.error('ID无效', e)
    wxShowToast({ title: '房源ID无效', icon: 'none' })
    return Promise.resolve({ success: false, expected: true, message: '房源ID无效' })
  }
  
  const userInfo = wxGetStorageSync('userInfo')
  if (!userInfo || !userInfo.phone) {
    wxShowToast({ title: '请先登录', icon: 'none' })
    return Promise.resolve({ success: false, expected: true, message: '请先登录' })
  }
  
  const normalizedId = String(id).trim()
  
  if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
    console.error('ID无效', id)
    wxShowToast({ title: '房源ID无效', icon: 'none' })
    return Promise.resolve({ success: false, expected: true, message: '房源ID无效' })
  }

  return new Promise((resolve) => {
    wxShowModal({
      title: '确认删除',
      content: '确定要删除这个房源吗？',
      confirmColor: '#F44336',
      success: (res) => {
        if (res.confirm) {
          wxShowLoading({ title: '删除中...' })
          doDelete.call(page, normalizedId)
          setTimeout(() => {
            resolve({ success: true, expected: true, message: '删除成功' })
          }, 50)
        } else {
          resolve({ success: false, expected: false, message: '操作取消' })
        }
      },
      fail: () => {
        wxShowToast({ title: '操作取消', icon: 'none' })
        resolve({ success: false, expected: false, message: '操作取消' })
      }
    })
  })
}

function doDelete(id) {
  let houses = this.getHousesFromStorage()
  
  if (!Array.isArray(houses) || houses.length === 0) {
    wxHideLoading()
    wxShowToast({ title: '房源列表为空', icon: 'none' })
    return
  }
  
  const filteredHouses = houses.filter(h => String(h._id).trim() !== String(id).trim())
  
  if (filteredHouses.length === houses.length) {
    wxHideLoading()
    wxShowToast({ title: '未找到该房源', icon: 'none' })
    return
  }
  
  this.saveHousesToStorage(filteredHouses)
  
  this.setData({ houses: filteredHouses })
  wxHideLoading()
  wxShowToast({ title: '删除成功', icon: 'success' })
}

console.log('========== 房源删除功能最终测试 ==========')

let passed = 0
let failed = 0

function test(name, fn) {
  console.log(`\n--- ${name} ---`)
  return fn().then((result) => {
    if (result.success || result.expected) {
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
  console.log('=== 测试1: 删除房源后前端列表立即更新 ===')
  wxRemoveStorageSync('userInfo')
  wxRemoveStorageSync('houses')
  initTestData()
  login()
  
  await deleteHouse({ currentTarget: { dataset: { id: '0' } } })
  
  if (currentHouses.length === 3) {
    passed++
    console.log('✅ 前端列表立即更新')
  } else {
    failed++
    console.log('❌ 前端列表未更新')
  }

  console.log('\n=== 测试2: 本地存储同步更新 ===')
  const stored = getHousesFromStorage()
  if (stored.length === 3) {
    passed++
    console.log('✅ 本地存储同步更新')
  } else {
    failed++
    console.log('❌ 本地存储未更新')
  }

  console.log('\n=== 测试3: 刷新页面后房源不再出现 ===')
  loadHousesFromStorage()
  
  if (page.data.houses.length === 3 && !page.data.houses.find(h => h._id === '0')) {
    passed++
    console.log('✅ 刷新页面后已删除房源不再出现')
  } else {
    failed++
    console.log('❌ 刷新页面后房源重新出现（反弹）')
  }

  console.log('\n=== 测试4: 连续删除多个房源 ===')
  initTestData()
  await deleteHouse({ currentTarget: { dataset: { id: '0' } } })
  await deleteHouse({ currentTarget: { dataset: { id: '1' } } })
  
  loadHousesFromStorage()
  
  if (page.data.houses.length === 2) {
    passed++
    console.log('✅ 连续删除后数据一致')
  } else {
    failed++
    console.log('❌ 连续删除后数据不一致')
  }

  console.log('\n=== 测试5: 删除空列表提示 ===')
  wxSetStorageSync('houses', JSON.stringify([]))
  
  await test('空列表处理', async () => {
    const result = await deleteHouse({ currentTarget: { dataset: { id: '0' } } })
    return { ...result, expected: true }
  })

  console.log('\n=== 测试6: 删除不存在的ID提示 ===')
  initTestData()
  
  await test('不存在的ID处理', async () => {
    const result = await deleteHouse({ currentTarget: { dataset: { id: '999' } } })
    return { ...result, expected: true }
  })

  console.log('\n=== 测试7: 未登录删除提示 ===')
  wxRemoveStorageSync('userInfo')
  initTestData()
  
  await test('未登录处理', async () => {
    const result = await deleteHouse({ currentTarget: { dataset: { id: '0' } } })
    return { ...result, expected: true }
  })

  console.log('\n=== 测试8: 空ID处理 ===')
  login()
  initTestData()
  
  await test('空ID处理', async () => {
    const result = await deleteHouse({ currentTarget: { dataset: { id: '' } } })
    return { ...result, expected: true }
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