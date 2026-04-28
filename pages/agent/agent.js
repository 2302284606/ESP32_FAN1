Page({
  data: {
    isLoggedIn: false,
    agent: {
      name: '',
      phone: '',
      company: '',
      desc: '',
      avatar: ''
    }
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo && userInfo.phone) {
      this.setData({ isLoggedIn: true })
      this.loadAgentData(userInfo)
    } else {
      this.setData({ isLoggedIn: false, agent: {} })
    }
  },

  formatPhone(phone) {
    if (!phone || phone.length !== 11) {
      return phone
    }
    return phone.slice(0, 3) + '****' + phone.slice(-4)
  },

  loadAgentData(userInfo) {
    const savedAgent = wx.getStorageSync('agentInfo')
    const phone = savedAgent.phone || userInfo.phone || ''
    const agent = {
      name: savedAgent.name || userInfo.name || '',
      phone: phone,
      formattedPhone: this.formatPhone(phone),
      company: savedAgent.company || userInfo.company || '',
      desc: savedAgent.desc || userInfo.desc || '',
      avatar: savedAgent.avatar || userInfo.avatar || ''
    }
    this.setData({ agent })
  },

  goLogin() {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  },

  input(e) {
    const key = e.currentTarget.dataset.key
    this.setData({
      [`agent.${key}`]: e.detail.value
    })
  },

  chooseAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFilePaths[0]
        this.setData({
          'agent.avatar': tempFilePath
        })
      },
      fail: () => {
        wx.showToast({ title: '选择图片失败', icon: 'none' })
      }
    })
  },

  goBack() {
    wx.navigateBack()
  },

  goMyHouses() {
    if (!this.data.isLoggedIn) {
      this.goLogin()
      return
    }
    wx.showToast({ title: '我的房源', icon: 'none' })
  },

  goClients() {
    if (!this.data.isLoggedIn) {
      this.goLogin()
      return
    }
    wx.navigateTo({ url: '/pages/client/client' })
  },

  goFollow() {
    if (!this.data.isLoggedIn) {
      this.goLogin()
      return
    }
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
      wx.setStorageSync('agentInfo', agent)
      
      const userInfo = wx.getStorageSync('userInfo')
      if (userInfo) {
        userInfo.name = agent.name
        userInfo.phone = agent.phone
        userInfo.company = agent.company
        userInfo.desc = agent.desc
        userInfo.avatar = agent.avatar
        wx.setStorageSync('userInfo', userInfo)
      }

      wx.hideLoading()
      wx.showToast({ title: '保存成功', icon: 'success' })
    }, 500)
  },

  goLoginPage() {
    wx.navigateTo({
      url: '/pages/login/login'
    })
  }
})