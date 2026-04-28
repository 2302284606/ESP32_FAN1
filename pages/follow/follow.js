Page({
  data: {
    clientId: '',
    content: '',
    selectedType: '电话',
    nextDate: '',
    followTypes: ['电话', '微信', '短信', '面谈', '其他'],
    historyList: []
  },

  onLoad(options) {
    if (options && options.clientId) {
      this.setData({ clientId: options.clientId })
    }
    this.loadHistory()
  },

  loadHistory() {
    const mockHistory = [
      { time: '2024-04-28 14:30', content: '客户对房源感兴趣，约好明天上午看房', type: '电话' },
      { time: '2024-04-27 10:15', content: '发送了几套符合客户需求的房源', type: '微信' },
      { time: '2024-04-26 16:45', content: '初次沟通，了解客户需求：3室2厅，预算300万左右', type: '电话' }
    ]
    this.setData({ historyList: mockHistory })
  },

  goBack() {
    wx.navigateBack()
  },

  input(e) {
    this.setData({ content: e.detail.value })
  },

  selectType(e) {
    const val = e.currentTarget.dataset.val
    this.setData({ selectedType: val })
  },

  onDateChange(e) {
    this.setData({ nextDate: e.detail.value })
  },

  submit() {
    if (!this.data.content) {
      wx.showToast({ title: '请输入跟进内容', icon: 'none' })
      return
    }

    wx.showLoading({ title: '保存中...' })

    setTimeout(() => {
      wx.hideLoading()
      wx.showToast({ title: '保存成功', icon: 'success' })
      this.setData({
        content: '',
        historyList: [{
          time: new Date().toLocaleString(),
          content: this.data.content,
          type: this.data.selectedType
        }, ...this.data.historyList]
      })
    }, 500)
  }
})