Page({
  data: {
    list: [],
    searchText: ''
  },

  onShow() {
    this.loadClients()
  },

  loadClients() {
    const mockClients = [
      { _id: '1', name: '张先生', phone: '13800138001', createTime: new Date() },
      { _id: '2', name: '李女士', phone: '13900139002', createTime: new Date() },
      { _id: '3', name: '王经理', phone: '13700137003', createTime: new Date() },
      { _id: '4', name: '陈先生', phone: '13600136004', createTime: new Date() },
      { _id: '5', name: '刘小姐', phone: '13500135005', createTime: new Date() }
    ]
    this.setData({ list: mockClients })
  },

  goBack() {
    wx.navigateBack()
  },

  searchInput(e) {
    this.setData({ searchText: e.detail.value })
    if (e.detail.value) {
      const filtered = this.data.list.filter(item => 
        item.name.includes(e.detail.value) || item.phone.includes(e.detail.value)
      )
      this.setData({ list: filtered })
    } else {
      this.loadClients()
    }
  },

  addClient() {
    wx.showModal({
      title: '添加客户',
      editable: true,
      placeholderText: '请输入客户姓名',
      success: (res) => {
        if (res.confirm && res.content) {
          this.setData({
            list: [{ _id: Date.now().toString(), name: res.content, phone: '', createTime: new Date() }, ...this.data.list]
          })
          wx.showToast({ title: '添加成功', icon: 'success' })
        }
      }
    })
  },

  viewClient(e) {
    const id = e.currentTarget.dataset.id
    const client = this.data.list.find(c => c._id === id)
    if (client) {
      wx.showModal({
        title: client.name,
        content: `电话: ${client.phone || '暂无'}`,
        showCancel: false
      })
    }
  },

  callClient(e) {
    const phone = e.currentTarget.dataset.phone
    if (phone) {
      wx.makePhoneCall({ phoneNumber: phone })
    } else {
      wx.showToast({ title: '暂无电话号码', icon: 'none' })
    }
  },

  goFollow(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/pages/follow/follow?clientId=' + id
    })
  }
})