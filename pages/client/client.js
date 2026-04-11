Page({
  data: { list: [] },

  onShow() {
    wx.cloud.database().collection('clients')
      .get()
      .then(res => {
        this.setData({ list: res.data })
      })
  },

  addClient() {
    wx.cloud.database().collection('clients').add({
      data: {
        name: '新客户',
        phone: '',
        createTime: new Date()
      }
    }).then(() => this.onShow())
  }
})