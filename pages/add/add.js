Page({
  data: {
    isEdit: false,
    id: '',
    title: '',
    price: '',
    area: '',
    layout: '',
    floor: '',
    direction: '',
    decoration: '',
    community: '',
    address: '',
    desc: '',
    images: [],
    decorationTypes: ['豪华装', '精装', '简装', '毛坯'],
    selectedDeco: ''
  },

  onLoad(options) {
    if (options && options.id) {
      this.setData({
        isEdit: true,
        id: options.id
      })
      this.loadHouseData(options.id)
    }
  },

  loadHouseData(id) {
    const houses = this.getHousesFromStorage()
    const house = houses.find(h => h._id === id)
    if (house) {
      this.setData({
        title: house.title,
        price: house.price.toString(),
        area: house.area,
        layout: house.layout || '',
        floor: house.floor || '',
        direction: house.direction || '',
        decoration: house.decoration || '',
        community: house.community || '',
        address: house.address || '',
        desc: house.desc || '',
        selectedDeco: house.decoration || '',
        images: house.images || []
      })
    }
  },

  getHousesFromStorage() {
    try {
      const data = wx.getStorageSync('houses')
      return data ? JSON.parse(data) : []
    } catch (e) {
      return []
    }
  },

  saveHousesToStorage(houses) {
    wx.setStorageSync('houses', JSON.stringify(houses))
  },

  onTitleInput(e) {
    this.setData({ title: e.detail.value })
  },

  onPriceInput(e) {
    this.setData({ price: e.detail.value })
  },

  onAreaInput(e) {
    this.setData({ area: e.detail.value })
  },

  onLayoutInput(e) {
    this.setData({ layout: e.detail.value })
  },

  onFloorInput(e) {
    this.setData({ floor: e.detail.value })
  },

  onDirectionInput(e) {
    this.setData({ direction: e.detail.value })
  },

  onCommunityInput(e) {
    this.setData({ community: e.detail.value })
  },

  onAddressInput(e) {
    this.setData({ address: e.detail.value })
  },

  onDescInput(e) {
    this.setData({ desc: e.detail.value })
  },

  selectDeco(e) {
    const val = e.currentTarget.dataset.val
    this.setData({
      selectedDeco: val,
      decoration: val
    })
  },

  chooseImage() {
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || !userInfo.phone) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    wx.chooseImage({
      count: 9 - this.data.images.length,
      success: res => {
        this.uploadImages(res.tempFilePaths)
      },
      fail: () => {
        wx.showToast({ title: '图片选择失败', icon: 'none' })
      }
    })
  },

  uploadImages(tempFilePaths) {
    wx.showLoading({ title: '上传中...' })
    
    const uploadPromises = tempFilePaths.map((tempPath, index) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          if (Math.random() > 0.1) {
            const remoteUrl = `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=real%20estate%20house%20image%20${Date.now()}-${index}&image_size=square`
            resolve({ success: true, url: remoteUrl })
          } else {
            resolve({ success: false })
          }
        }, 300 + Math.random() * 500)
      })
    })

    Promise.all(uploadPromises).then(results => {
      wx.hideLoading()
      
      const uploadedUrls = results.filter(r => r.success).map(r => r.url)
      const failedCount = results.filter(r => !r.success).length

      if (uploadedUrls.length > 0) {
        const updatedImages = [...this.data.images, ...uploadedUrls]
        this.setData({ images: updatedImages })
        
        if (this.data.isEdit && this.data.id) {
          this.syncToStorage(updatedImages)
        }
      }

      if (failedCount > 0) {
        wx.showToast({ title: `${failedCount}张图片上传失败`, icon: 'none' })
      } else if (uploadedUrls.length > 0) {
        wx.showToast({ title: '图片上传成功', icon: 'success' })
      }
    }).catch(() => {
      wx.hideLoading()
      wx.showToast({ title: '图片上传失败', icon: 'none' })
    })
  },

  syncToStorage(images) {
    try {
      const houses = this.getHousesFromStorage()
      const updatedHouses = houses.map(h => {
        if (String(h._id).trim() === String(this.data.id).trim()) {
          return { ...h, images }
        }
        return h
      })
      this.saveHousesToStorage(updatedHouses)
    } catch (e) {
      console.error('同步存储失败:', e)
    }
  },

  deleteImage(e) {
    const index = e.currentTarget.dataset.index
    const images = [...this.data.images]
    images.splice(index, 1)
    this.setData({ images })
  },

  goBack() {
    wx.navigateBack()
  },

  submit() {
    const userInfo = wx.getStorageSync('userInfo')
    if (!userInfo || !userInfo.phone) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    const { title, price, area, isEdit, id } = this.data

    if (!title.trim()) {
      wx.showToast({ title: '请输入标题', icon: 'none' })
      return
    }

    if (!price.trim()) {
      wx.showToast({ title: '请输入价格', icon: 'none' })
      return
    }

    if (!area.trim()) {
      wx.showToast({ title: '请输入面积', icon: 'none' })
      return
    }

    if (isEdit) {
      const normalizedId = String(id).trim()
      if (!normalizedId || normalizedId === 'undefined' || normalizedId === 'null') {
        wx.showToast({ title: '房源ID无效', icon: 'none' })
        return
      }
    }

    wx.showLoading({ title: '提交中...' })

    setTimeout(() => {
      wx.hideLoading()
      
      const houses = this.getHousesFromStorage()
      const houseData = {
        _id: isEdit ? id : Date.now().toString(),
        title: title.trim(),
        price: price.trim(),
        area: area.trim(),
        layout: this.data.layout?.trim() || '',
        floor: this.data.floor?.trim() || '',
        direction: this.data.direction?.trim() || '',
        decoration: this.data.decoration?.trim() || '',
        community: this.data.community?.trim() || '',
        address: this.data.address?.trim() || '',
        desc: this.data.desc?.trim() || '',
        images: this.data.images.length > 0 ? this.data.images : ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20house%20exterior%20real%20estate&image_size=square'],
        createTime: new Date().toLocaleString()
      }

      if (isEdit) {
        const updatedHouses = houses.map(h => 
          String(h._id).trim() === String(id).trim() ? houseData : h
        )
        this.saveHousesToStorage(updatedHouses)
      } else {
        houses.unshift(houseData)
        this.saveHousesToStorage(houses)
      }

      const toastTitle = isEdit ? '修改成功' : '发布成功'
      wx.showToast({ title: toastTitle, icon: 'success' })
      
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }, 500)
  }
})