Page({
  data: {
    agent: {
      name: '',
      phone: '',
      company: '',
      desc: '',
      avatar: ''
    }
  },

  onLoad() {
    this.loadAgentData()
  },

  loadAgentData() {
    const mockAgent = {
      name: '张经理',
      phone: '13800138000',
      company: '创客地产',
      desc: '从事房地产行业5年，专业负责佛山地区二手房买卖、租赁业务，熟悉各大楼盘，为您提供优质服务。'
    }
    this.setData({ agent: mockAgent })
  },

  input(e) {
    const key = e.currentTarget.dataset.key
    this.setData({
      [`agent.${key}`]: e.detail.value
    })
  },

  chooseAvatar() {
    wx.showToast({ title: '选择头像', icon: 'none' })
  },

  goBack() {
    wx.navigateBack()
  },

  goMyHouses() {
    wx.showToast({ title: '我的房源', icon: 'none' })
  },

  goClients() {
    wx.navigateTo({ url: '/pages/client/client' })
  },

  goFollow() {
    wx.navigateTo({ url: '/pages/follow/follow' })
  },

  goEstimate() {
    wx.navigateTo({ url: '/pages/estimate/estimate' })
  },

  goSettings() {
    wx.showToast({ title: '设置', icon: 'none' })
  },

  saveAgent() {
    const agent = this.data.agent

    if (!agent.name) {
      wx.showToast({ title: '请输入姓名', icon: 'none' })
      return
    }

    if (!agent.phone) {
      wx.showToast({ title: '请输入电话', icon: 'none' })
      return
    }

    wx.showLoading({ title: '保存中...' })

    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({ title: '保存成功', icon: 'success' })
    }, 500)
  }
})