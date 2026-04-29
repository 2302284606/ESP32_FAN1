Page({
  data: {
    agentId: '',
    houseId: '',
    isLoggedIn: false,
    agent: {
      name: '',
      phone: '',
      company: '',
      avatar: ''
    }
  },

  onLoad(options) {
    console.log('[AgentEdit] onLoad 开始执行', options)
    try {
      this.agentId = options.agentId || ''
      this.houseId = options.houseId || ''
      this.checkLoginStatus()
      if (this.agentId && this.houseId) {
        this.loadAgentData()
      }
      console.log('[AgentEdit] onLoad 执行完成', this.data)
    } catch (e) {
      console.error('[AgentEdit] onLoad 执行失败:', e)
      wx.showToast({
        title: '页面加载失败，请重试',
        icon: 'none',
        duration: 3000
      })
    }
  },

  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo')
    if (userInfo && userInfo.phone) {
      this.setData({ isLoggedIn: true })
    } else {
      this.setData({ isLoggedIn: false })
    }
  },

  loadAgentData() {
    console.log('[AgentEdit] loadAgentData 开始执行')
    try {
      const houses = this.getHousesFromStorage()
      const house = houses.find(h => h._id === this.houseId)
      
      const agentData = (house && house.agent) || {}
      
      this.setData({
        agent: {
          name: agentData.name || '',
          phone: agentData.phone || '',
          company: agentData.company || '',
          avatar: agentData.avatar || ''
        }
      })
      console.log('[AgentEdit] loadAgentData 执行完成', this.data.agent)
    } catch (e) {
      console.error('[AgentEdit] loadAgentData 执行失败:', e)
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

  goLogin() {
    wx.showToast({ title: '请先登录', icon: 'none' })
    setTimeout(() => {
      wx.navigateTo({ url: '/pages/login/login' })
    }, 1500)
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

  submit() {
    console.log('[AgentEdit] submit 开始执行')
    try {
      if (!this.data.isLoggedIn) {
        this.goLogin()
        return
      }

      if (!this.agentId || !this.houseId) {
        wx.showToast({ title: '经纪人ID无效', icon: 'none' })
        return
      }

      const agent = this.data.agent || {}
      const name = (agent.name || '').trim()
      const phone = (agent.phone || '').trim()

      if (!name) {
        wx.showToast({ title: '请填写完整信息', icon: 'none' })
        return
      }

      if (!phone) {
        wx.showToast({ title: '请填写完整信息', icon: 'none' })
        return
      }

      console.log('[AgentEdit] 验证通过，开始保存')
      this.updateAgentInfo()
    } catch (e) {
      console.error('[AgentEdit] submit 执行失败:', e)
      wx.showToast({ title: '提交失败，请重试', icon: 'none' })
    }
  },

  updateAgentInfo() {
    wx.showLoading({ title: '保存中...' })

    setTimeout(() => {
      const houses = this.getHousesFromStorage()
      const updatedHouses = houses.map(house => {
        if (house._id === this.houseId) {
          return {
            ...house,
            agent: {
              ...house.agent,
              _id: this.agentId,
              name: this.data.agent.name,
              phone: this.data.agent.phone,
              company: this.data.agent.company,
              avatar: this.data.agent.avatar || house.agent.avatar
            }
          }
        }
        return house
      })

      wx.setStorageSync('houses', JSON.stringify(updatedHouses))

      wx.hideLoading()
      wx.showToast({ title: '保存成功', icon: 'success' })

      setTimeout(() => {
        wx.navigateBack()
      }, 1500)
    }, 500)
  }
})