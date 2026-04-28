Page({
  data: {
    decorationTypes: ['豪华装', '精装', '简装', '毛坯'],
    selectedDeco: '',
    currentCity: '佛山',
    community: '',
    area: ''
  },

  selectDeco(e) {
    const val = e.currentTarget.dataset.val
    this.setData({
      selectedDeco: val
    })
  },

  onCommunityInput(e) {
    this.setData({
      community: e.detail.value
    })
  },

  onAreaInput(e) {
    this.setData({
      area: e.detail.value
    })
  },

  selectCity() {
    wx.showToast({
      title: '城市选择功能',
      icon: 'none'
    })
  },

  submitForm() {
    const { currentCity, community, area, selectedDeco } = this.data

    if (!community) {
      wx.showToast({
        title: '请输入小区名称',
        icon: 'none'
      })
      return
    }

    if (!area) {
      wx.showToast({
        title: '请输入房屋面积',
        icon: 'none'
      })
      return
    }

    if (!selectedDeco) {
      wx.showToast({
        title: '请选择装修类型',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '计算中...',
    })

    setTimeout(() => {
      wx.hideLoading()
      wx.showModal({
        title: '估价结果',
        content: `${currentCity} ${community}\n面积：${area}m²\n装修：${selectedDeco}\n\n预估价格：${this.calculatePrice()}元`,
        showCancel: false,
        confirmText: '我知道了'
      })
    }, 1000)
  },

  calculatePrice() {
    const basePrice = 20000
    const area = parseFloat(this.data.area) || 0
    let decoFactor = 1

    switch(this.data.selectedDeco) {
      case '豪华装':
        decoFactor = 1.3
        break
      case '精装':
        decoFactor = 1.15
        break
      case '简装':
        decoFactor = 1.05
        break
      case '毛坯':
        decoFactor = 1
        break
    }

    return Math.round(basePrice * area * decoFactor)
  }
})