Page({
  data: {
    list: [],
    searchText: ''
  },

  onShow() {
    this.loadClients()
  },

  getClientsFromStorage() {
    try {
      const data = wx.getStorageSync('clients')
      return data ? JSON.parse(data) : []
    } catch (e) {
      return []
    }
  },

  saveClientsToStorage(clients) {
    wx.setStorageSync('clients', JSON.stringify(clients))
  },

  loadClients() {
    let clients = this.getClientsFromStorage()
    
    if (clients.length === 0) {
      clients = [
        { _id: '1', name: '张先生', phone: '13800138001', createTime: new Date().toLocaleString() },
        { _id: '2', name: '李女士', phone: '13900139002', createTime: new Date().toLocaleString() },
        { _id: '3', name: '王经理', phone: '13700137003', createTime: new Date().toLocaleString() },
        { _id: '4', name: '陈先生', phone: '13600136004', createTime: new Date().toLocaleString() },
        { _id: '5', name: '刘小姐', phone: '13500135005', createTime: new Date().toLocaleString() }
      ]
      this.saveClientsToStorage(clients)
    }
    
    this.setData({ list: clients })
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
          const newClient = { 
            _id: Date.now().toString(), 
            name: res.content, 
            phone: '', 
            createTime: new Date().toLocaleString() 
          }
          const clients = [newClient, ...this.data.list]
          this.setData({ list: clients })
          this.saveClientsToStorage(clients)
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
        content: '电话: ' + (client.phone || '暂无'),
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
  },

  deleteClient(e) {
    const id = e.currentTarget.dataset.id
    
    wx.showModal({
      title: '删除客户',
      content: '确定要删除该客户吗？',
      success: (res) => {
        if (res.confirm) {
          const clients = this.data.list.filter(c => c._id !== id)
          this.setData({ list: clients })
          this.saveClientsToStorage(clients)
          wx.showToast({ title: '删除成功', icon: 'success' })
        }
      }
    })
  }
})