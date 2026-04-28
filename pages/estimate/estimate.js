Page({
  data: {
    area: '',
    community: '',
    selectedCity: '',
    selectedHouseType: '',
    selectedStyle: '',
    selectedBudget: '',
    showModal: false,
    showResult: false,
    calculatedPrice: 0,
    priceItems: [],
    modalTitle: '',
    modalOptions: [],
    currentModalType: '',
    
    cities: [
      '北京', '上海', '广州', '深圳', '杭州', '南京', '成都', '武汉',
      '重庆', '西安', '苏州', '郑州', '长沙', '天津', '青岛', '沈阳',
      '佛山', '东莞', '宁波', '无锡', '合肥', '大连', '厦门', '济南'
    ],
    
    houseTypes: [
      '1室1厅1厨1卫',
      '2室1厅1厨1卫',
      '2室2厅1厨1卫',
      '3室1厅1厨1卫',
      '3室2厅1厨2卫',
      '3室2厅1厨1卫',
      '4室2厅1厨2卫',
      '4室3厅1厨2卫',
      '5室及以上'
    ],
    
    decorationStyles: ['现代简约', '北欧风格', '中式风格', '欧式风格', '轻奢风格', '日式风格'],
    
    budgets: [
      '5万以下',
      '5-10万',
      '10-15万',
      '15-20万',
      '20-30万',
      '30-50万',
      '50万以上'
    ]
  },

  onAreaInput(e) {
    this.setData({
      area: e.detail.value
    })
  },

  onCommunityInput(e) {
    this.setData({
      community: e.detail.value
    })
  },

  selectCity() {
    this.setData({
      showModal: true,
      modalTitle: '选择城市',
      modalOptions: this.data.cities,
      currentModalType: 'city'
    })
  },

  selectHouseType() {
    this.setData({
      showModal: true,
      modalTitle: '选择户型',
      modalOptions: this.data.houseTypes,
      currentModalType: 'houseType'
    })
  },

  selectStyle(e) {
    const val = e.currentTarget.dataset.val
    this.setData({
      selectedStyle: this.data.selectedStyle === val ? '' : val
    })
  },

  selectBudget() {
    this.setData({
      showModal: true,
      modalTitle: '选择预算',
      modalOptions: this.data.budgets,
      currentModalType: 'budget'
    })
  },

  closeModal() {
    this.setData({
      showModal: false
    })
  },

  stopPropagation() {
  },

  getSelectedValue() {
    const { currentModalType } = this.data
    switch (currentModalType) {
      case 'city':
        return this.data.selectedCity
      case 'houseType':
        return this.data.selectedHouseType
      case 'budget':
        return this.data.selectedBudget
      default:
        return ''
    }
  },

  confirmModal(e) {
    const val = e.currentTarget.dataset.val
    const { currentModalType } = this.data
    
    let updateData = {
      showModal: false
    }
    
    switch (currentModalType) {
      case 'city':
        updateData.selectedCity = val
        break
      case 'houseType':
        updateData.selectedHouseType = val
        break
      case 'budget':
        updateData.selectedBudget = val
        break
    }
    
    this.setData(updateData)
  },

  submitForm() {
    const { selectedCity, community, area, selectedHouseType } = this.data

    if (!selectedCity) {
      wx.showToast({
        title: '请选择城市',
        icon: 'none'
      })
      return
    }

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

    if (!selectedHouseType) {
      wx.showToast({
        title: '请选择户型',
        icon: 'none'
      })
      return
    }

    wx.showLoading({
      title: '计算中...',
    })

    setTimeout(() => {
      wx.hideLoading()
      this.calculatePrice()
      this.setData({
        showResult: true
      })
    }, 1500)
  },

  calculatePrice() {
    const basePrice = 1800
    const area = parseFloat(this.data.area) || 0
    
    let styleFactor = 1
    switch(this.data.selectedStyle) {
      case '欧式风格':
      case '轻奢风格':
        styleFactor = 1.25
        break
      case '中式风格':
        styleFactor = 1.15
        break
      case '北欧风格':
      case '日式风格':
        styleFactor = 1.05
        break
      default:
        styleFactor = 1
    }

    let houseFactor = 1
    const roomCount = this.data.selectedHouseType ? parseInt(this.data.selectedHouseType.charAt(0)) : 3
    if (roomCount >= 4) {
      houseFactor = 1.1
    } else if (roomCount <= 1) {
      houseFactor = 0.9
    }

    const totalPrice = Math.round(basePrice * area * styleFactor * houseFactor)
    
    const materials = Math.round(totalPrice * 0.45)
    const labor = Math.round(totalPrice * 0.3)
    const design = Math.round(totalPrice * 0.1)
    const management = Math.round(totalPrice * 0.08)
    const other = totalPrice - materials - labor - design - management

    this.setData({
      calculatedPrice: totalPrice,
      priceItems: [
        { name: '主材费用', desc: '瓷砖、地板、橱柜等', price: '¥' + this.formatPrice(materials) },
        { name: '施工费用', desc: '水电改造、木工、油漆等', price: '¥' + this.formatPrice(labor) },
        { name: '设计费用', desc: '户型设计、效果图等', price: '¥' + this.formatPrice(design) },
        { name: '管理费用', desc: '工程监理、材料管理等', price: '¥' + this.formatPrice(management) },
        { name: '其他费用', desc: '杂费、税费等', price: '¥' + this.formatPrice(other) }
      ]
    })
  },

  formatPrice(price) {
    if (price >= 10000) {
      return (price / 10000).toFixed(1) + '万'
    }
    return price.toLocaleString()
  },

  closeResult() {
    this.setData({
      showResult: false
    })
  },

  contactConsultant() {
    wx.showModal({
      title: '联系顾问',
      content: '我们的装修顾问将在24小时内与您联系，请保持电话畅通！',
      showCancel: false,
      confirmText: '知道了',
      success: () => {
        this.setData({
          showResult: false
        })
      }
    })
  }
})