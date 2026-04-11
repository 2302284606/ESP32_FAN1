Page({
  data: {
    clientId: '',
    content: ''
  },

  input(e) {
    this.setData({ content: e.detail.value })
  },

  submit() {
    wx.cloud.database().collection('follows').add({
      data: {
        clientId: this.data.clientId,
        content: this.data.content,
        time: new Date()
      }
    }).then(() => {
      wx.showToast({ title: '已记录' })
    })
  }
})