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
    wx.chooseImage({
      count: 9,
      success: res => {
        this.setData({ images: [...this.data.images, ...res.tempFilePaths] })
      }
    })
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
    const { title, price, area } = this.data

    if (!title) {
      wx.showToast({ title: '请输入标题', icon: 'none' })
      return
    }

    if (!price) {
      wx.showToast({ title: '请输入价格', icon: 'none' })
      return
    }

    if (!area) {
      wx.showToast({ title: '请输入面积', icon: 'none' })
      return
    }

    wx.showLoading({ title: '提交中...' })

    setTimeout(() => {
      wx.hideLoading()
      
      const houses = this.getHousesFromStorage()
      const houseData = {
        _id: this.data.isEdit ? this.data.id : Date.now().toString(),
        title: this.data.title,
        price: this.data.price,
        area: this.data.area,
        layout: this.data.layout,
        floor: this.data.floor,
        direction: this.data.direction,
        decoration: this.data.decoration,
        community: this.data.community,
        address: this.data.address,
        desc: this.data.desc,
        images: this.data.images.length > 0 ? this.data.images : ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20house%20exterior%20real%20estate&image_size=square'],
        createTime: new Date().toLocaleString()
      }

      if (this.data.isEdit) {
        const index = houses.findIndex(h => h._id === this.data.id)
        if (index > -1) {
          houses[index] = houseData
        }
      } else {
        houses.unshift(houseData)
      }

      this.saveHousesToStorage(houses)

      const toastTitle = this.data.isEdit ? '修改成功' : '发布成功'
      wx.showToast({ title: toastTitle, icon: 'success' })
      
      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }, 500)
  }
})