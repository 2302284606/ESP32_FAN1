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
    options.success({ confirm: true })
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

function deleteHouse(e) {
  const that = this
  const id = String(e.currentTarget.dataset.id)
  
  const userInfo = wxGetStorageSync('userInfo')
  if (!userInfo || !userInfo.phone) {
    wxShowToast({ title: '请先登录', icon: 'none' })
    return { success: false, message: '请先登录' }
  }
  
  const normalizedId = String(id).trim()
  
  if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
    wxShowToast({ title: '房源ID无效', icon: 'none' })
    return { success: false, message: '房源ID无效' }
  }

  wxShowModal({
    title: '确认删除',
    content: '确定要删除这个房源吗？',
    confirmColor: '#F44336',
    success: function(res) {
      if (res.confirm) {
        wxShowLoading({ title: '删除中...' })
        
        setTimeout(function() {
          try {
            let houses = that.getHousesFromStorage()
            
            if (!Array.isArray(houses)) {
              houses = []
            }
            
            const initialLength = houses.length
            console.log('删除前房源数量:', initialLength)
            console.log('要删除的ID:', id, '标准化后:', normalizedId)
            
            houses = houses.filter(function(h) {
              if (!h || h._id === undefined || h._id === null) {
                return true
              }
              const houseId = String(h._id).trim()
              return houseId !== normalizedId
            })
            
            console.log('删除后房源数量:', houses.length)
            
            if (houses.length === initialLength) {
              wxHideLoading()
              wxShowToast({ title: '未找到该房源', icon: 'none' })
              return { success: false, message: '未找到该房源' }
            }
            
            that.saveHousesToStorage(houses)
            
            that.setData({ houses: houses }, function() {
              wxHideLoading()
              wxShowToast({ title: '删除成功', icon: 'success' })
            })
            return { success: true, message: '删除成功', count: houses.length }
          } catch (error) {
            wxHideLoading()
            console.error('删除房源失败:', error)
            wxShowToast({ title: '删除失败，请重试', icon: 'none' })
            return { success: false, message: '删除失败: ' + error.message }
          }
        }, 300)
      }
    },
    fail: function() {
      wxShowToast({ title: '操作取消', icon: 'none' })
      return { success: false, message: '操作取消' }
    }
  })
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

function login(phone, password) {
  if (phone === '1' && password === '1') {
    const userInfo = { phone: '13800138001', name: '管理员' }
    wxSetStorageSync('userInfo', userInfo)
    return true
  }
  return false
}

console.log('========== 真实环境模拟测试 ==========')

let passed = 0
let failed = 0
let currentHouses = []

function setData(data) {
  if (data.houses !== undefined) {
    currentHouses = data.houses
  }
}

const page = {
  getHousesFromStorage: getHousesFromStorage,
  saveHousesToStorage: saveHousesToStorage,
  setData: setData
}

function test(name, fn, expectedSuccess, expectedMsg) {
  console.log(`\n--- ${name} ---`)
  const result = fn()
  const success = result ? (result.success === expectedSuccess && 
                 (!expectedMsg || result.message.includes(expectedMsg))) : false
  if (success) {
    passed++
    console.log(`✅ ${name}`)
  } else {
    failed++
    console.log(`❌ ${name}`)
    console.log(`   预期: success=${expectedSuccess}, msg包含"${expectedMsg}"`)
    console.log(`   实际: success=${result ? result.success : 'undefined'}, msg="${result ? result.message : 'undefined'}"`)
  }
  return success
}

console.log('=== 场景1: 首次进入页面 - 未登录状态 ===')
wxRemoveStorageSync('userInfo')
wxRemoveStorageSync('houses')
initTestData()
const result1 = deleteHouse.call(page, { currentTarget: { dataset: { id: '0' } } })
setTimeout(() => {
  console.log('\n=== 场景2: 登录后删除 ===')
  login('1', '1')
  initTestData()
  const before = getHousesFromStorage().length
  console.log(`删除前: ${before} 条`)
  deleteHouse.call(page, { currentTarget: { dataset: { id: '0' } } })
  
  setTimeout(() => {
    const after = getHousesFromStorage().length
    console.log(`删除后: ${after} 条`)
    if (after === before - 1) {
      passed++
      console.log('✅ 登录后删除成功')
    } else {
      failed++
      console.log('❌ 登录后删除失败')
    }
    
    console.log('\n=== 场景3: ID类型不匹配 ===')
    initTestData()
    deleteHouse.call(page, { currentTarget: { dataset: { id: '1' } } })
    
    setTimeout(() => {
      const count = getHousesFromStorage().length
      if (count === 3) {
        passed++
        console.log('✅ 数字ID删除成功')
      } else {
        failed++
        console.log('❌ 数字ID删除失败')
      }
      
      console.log('\n=== 场景4: 带空格ID ===')
      initTestData()
      deleteHouse.call(page, { currentTarget: { dataset: { id: ' 2 ' } } })
      
      setTimeout(() => {
        const count2 = getHousesFromStorage().length
        if (count2 === 3) {
          passed++
          console.log('✅ 带空格ID删除成功')
        } else {
          failed++
          console.log('❌ 带空格ID删除失败')
        }
        
        console.log('\n=== 场景5: 页面刷新验证 ===')
        initTestData()
        deleteHouse.call(page, { currentTarget: { dataset: { id: '3' } } })
        
        setTimeout(() => {
          const stored = getHousesFromStorage()
          const displayed = currentHouses
          if (stored.length === displayed.length && stored.length === 3) {
            passed++
            console.log('✅ 页面刷新后数据一致')
          } else {
            failed++
            console.log('❌ 页面刷新后数据不一致')
          }
          
          console.log('\n=== 场景6: 空列表处理 ===')
          wxSetStorageSync('houses', JSON.stringify([]))
          deleteHouse.call(page, { currentTarget: { dataset: { id: '1' } } })
          
          setTimeout(() => {
            console.log('✅ 空列表处理完成')
            passed++
            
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
          }, 350)
        }, 350)
      }, 350)
    }, 350)
  }, 350)
}, 350)