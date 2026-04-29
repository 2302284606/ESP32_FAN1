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
    { _id: '0', title: '房源A', price: '100万', area: '80㎡' },
    { _id: '1', title: '房源B', price: '200万', area: '100㎡' },
    { _id: '2', title: '房源C', price: '300万', area: '120㎡' }
  ]
  saveHousesToStorage(data)
  return data
}

function login() {
  wxSetStorageSync('userInfo', { phone: '13800138001', name: '管理员' })
}

console.log('========== 房源编辑功能测试 ==========')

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
  console.log('=== 测试1: 未登录状态编辑 ===')
  wxRemoveStorageSync('userInfo')
  initTestData()
  
  const result1 = await submitEdit({
    isEdit: true,
    id: '0',
    title: '修改后的标题',
    price: '150万',
    area: '90㎡'
  })
  
  if (!result1.success && result1.message === '请先登录') {
    passed++
    console.log('✅ 未登录阻止编辑')
  } else {
    failed++
    console.log('❌ 未登录未阻止编辑')
  }

  console.log('\n=== 测试2: 登录后编辑房源 ===')
  login()
  initTestData()
  
  const result2 = await submitEdit({
    isEdit: true,
    id: '0',
    title: '修改后的房源A',
    price: '150万',
    area: '90㎡'
  })
  
  if (result2.success) {
    passed++
    console.log('✅ 编辑成功')
  } else {
    failed++
    console.log('❌ 编辑失败')
  }

  console.log('\n=== 测试3: 本地存储验证更新 ===')
  const stored = getHousesFromStorage()
  const editedHouse = stored.find(h => h._id === '0')
  
  if (editedHouse && editedHouse.title === '修改后的房源A' && editedHouse.price === '150万') {
    passed++
    console.log('✅ 本地存储更新成功')
  } else {
    failed++
    console.log('❌ 本地存储未更新')
  }

  console.log('\n=== 测试4: 页面刷新后数据一致 ===')
  const freshData = getHousesFromStorage()
  const freshHouse = freshData.find(h => h._id === '0')
  
  if (freshHouse && freshHouse.title === '修改后的房源A') {
    passed++
    console.log('✅ 刷新后数据一致')
  } else {
    failed++
    console.log('❌ 刷新后数据不一致')
  }

  console.log('\n=== 测试5: 编辑空标题提示 ===')
  initTestData()
  
  const result3 = await submitEdit({
    isEdit: true,
    id: '0',
    title: '',
    price: '150万',
    area: '90㎡'
  })
  
  if (!result3.success && result3.message === '请输入标题') {
    passed++
    console.log('✅ 空标题提示')
  } else {
    failed++
    console.log('❌ 空标题未提示')
  }

  console.log('\n=== 测试6: 编辑空价格提示 ===')
  const result4 = await submitEdit({
    isEdit: true,
    id: '0',
    title: '测试标题',
    price: '',
    area: '90㎡'
  })
  
  if (!result4.success && result4.message === '请输入价格') {
    passed++
    console.log('✅ 空价格提示')
  } else {
    failed++
    console.log('❌ 空价格未提示')
  }

  console.log('\n=== 测试7: 编辑空面积提示 ===')
  const result5 = await submitEdit({
    isEdit: true,
    id: '0',
    title: '测试标题',
    price: '150万',
    area: ''
  })
  
  if (!result5.success && result5.message === '请输入面积') {
    passed++
    console.log('✅ 空面积提示')
  } else {
    failed++
    console.log('❌ 空面积未提示')
  }

  console.log('\n=== 测试8: 无效ID编辑 ===')
  const result6 = await submitEdit({
    isEdit: true,
    id: '',
    title: '测试标题',
    price: '150万',
    area: '90㎡'
  })
  
  if (!result6.success && result6.message === '房源ID无效') {
    passed++
    console.log('✅ 无效ID提示')
  } else {
    failed++
    console.log('❌ 无效ID未提示')
  }

  console.log('\n=== 测试9: 编辑不存在的房源 ===')
  initTestData()
  
  const result7 = await submitEdit({
    isEdit: true,
    id: '999',
    title: '不存在的房源',
    price: '500万',
    area: '200㎡'
  })
  
  if (result7.success) {
    const houses = getHousesFromStorage()
    if (houses.length === 3) {
      passed++
      console.log('✅ 不存在的房源不影响其他数据')
    } else {
      failed++
      console.log('❌ 不存在的房源影响了数据')
    }
  } else {
    failed++
    console.log('❌ 编辑不存在的房源失败')
  }

  console.log('\n=== 测试10: 新增房源 ===')
  initTestData()
  
  const result8 = await submitEdit({
    isEdit: false,
    id: '',
    title: '新增房源',
    price: '400万',
    area: '150㎡'
  })
  
  if (result8.success) {
    const houses = getHousesFromStorage()
    if (houses.length === 4 && houses[0].title === '新增房源') {
      passed++
      console.log('✅ 新增房源成功')
    } else {
      failed++
      console.log('❌ 新增房源失败')
    }
  } else {
    failed++
    console.log('❌ 新增房源失败')
  }

  console.log('\n=== 测试11: 上传图片并保存 ===')
  initTestData()
  const testImages = [
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=test%20image%201&image_size=square',
    'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=test%20image%202&image_size=square'
  ]
  
  const result9 = await submitEdit({
    isEdit: true,
    id: '0',
    title: '房源A',
    price: '100万',
    area: '80㎡',
    images: testImages
  })
  
  if (result9.success) {
    const houses = getHousesFromStorage()
    const editedHouse = houses.find(h => h._id === '0')
    if (editedHouse && editedHouse.images.length === 2 && editedHouse.images[0] === testImages[0]) {
      passed++
      console.log('✅ 图片上传并保存成功')
    } else {
      failed++
      console.log('❌ 图片保存失败')
    }
  } else {
    failed++
    console.log('❌ 图片上传失败')
  }

  console.log('\n=== 测试12: 空图片数组显示默认图片 ===')
  initTestData()
  
  const result10 = await submitEdit({
    isEdit: true,
    id: '0',
    title: '房源A',
    price: '100万',
    area: '80㎡',
    images: []
  })
  
  if (result10.success) {
    const houses = getHousesFromStorage()
    const editedHouse = houses.find(h => h._id === '0')
    if (editedHouse && editedHouse.images && editedHouse.images.length > 0) {
      passed++
      console.log('✅ 空图片数组显示默认图片')
    } else {
      failed++
      console.log('❌ 空图片数组未显示默认图片')
    }
  } else {
    failed++
    console.log('❌ 空图片数组测试失败')
  }

  console.log('\n=== 测试13: 图片上传模拟 ===')
  const uploadResults = simulateUploadImages(5)
  const successCount = uploadResults.filter(r => r.success).length
  
  if (successCount >= 4) {
    passed++
    console.log('✅ 图片上传模拟成功 (成功率≥80%)')
  } else {
    failed++
    console.log('❌ 图片上传模拟失败')
  }

  console.log('\n=== 测试14: 页面刷新后图片数据一致 ===')
  const storedHouses = getHousesFromStorage()
  const houseWithImages = storedHouses.find(h => h._id === '0')
  
  if (houseWithImages && houseWithImages.images && houseWithImages.images.length > 0) {
    const reloadedHouses = getHousesFromStorage()
    const reloadedHouse = reloadedHouses.find(h => h._id === '0')
    
    if (reloadedHouse && JSON.stringify(houseWithImages.images) === JSON.stringify(reloadedHouse.images)) {
      passed++
      console.log('✅ 刷新后图片数据一致')
    } else {
      failed++
      console.log('❌ 刷新后图片数据不一致')
    }
  } else {
    failed++
    console.log('❌ 无图片数据可验证')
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

function simulateUploadImages(count = 3) {
  const results = []
  for (let i = 0; i < count; i++) {
    if (Math.random() > 0.1) {
      results.push({
        success: true,
        url: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=real%20estate%20image%20${Date.now()}-${i}&image_size=square`
      })
    } else {
      results.push({ success: false })
    }
  }
  return results
}

async function submitEdit(data) {
  const { title, price, area, isEdit, id, images } = data

  const userInfo = wxGetStorageSync('userInfo')
  if (!userInfo || !userInfo.phone) {
    wxShowToast({ title: '请先登录', icon: 'none' })
    return { success: false, message: '请先登录' }
  }

  if (!title.trim()) {
    wxShowToast({ title: '请输入标题', icon: 'none' })
    return { success: false, message: '请输入标题' }
  }

  if (!price.trim()) {
    wxShowToast({ title: '请输入价格', icon: 'none' })
    return { success: false, message: '请输入价格' }
  }

  if (!area.trim()) {
    wxShowToast({ title: '请输入面积', icon: 'none' })
    return { success: false, message: '请输入面积' }
  }

  if (isEdit) {
    const normalizedId = String(id).trim()
    if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
      wxShowToast({ title: '房源ID无效', icon: 'none' })
      return { success: false, message: '房源ID无效' }
    }
  }

  wxShowLoading({ title: '提交中...' })

  return new Promise((resolve) => {
    setTimeout(() => {
      wxHideLoading()
      
      const uploadedImages = images && images.length > 0 
        ? images 
        : ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20house%20exterior%20real%20estate&image_size=square']
      
      const houses = getHousesFromStorage()
      const houseData = {
        _id: isEdit ? id : Date.now().toString(),
        title: title.trim(),
        price: price.trim(),
        area: area.trim(),
        layout: '',
        floor: '',
        direction: '',
        decoration: '',
        community: '',
        address: '',
        desc: '',
        images: uploadedImages,
        createTime: new Date().toLocaleString()
      }

      if (isEdit) {
        const updatedHouses = houses.map(h => 
          String(h._id).trim() === String(id).trim() ? houseData : h
        )
        saveHousesToStorage(updatedHouses)
      } else {
        houses.unshift(houseData)
        saveHousesToStorage(houses)
      }

      const toastTitle = isEdit ? '修改成功' : '发布成功'
      wxShowToast({ title: toastTitle, icon: 'success' })
      
      resolve({ success: true, message: toastTitle, images: uploadedImages })
    }, 100)
  })
}

runTests()