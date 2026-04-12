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

  // 加载经纪人数据
  loadAgentData() {
    const db = wx.cloud.database()
    db.collection('agents')
      .get()
      .then(res => {
        if (res.data && res.data.length > 0) {
          this.setData({
            agent: res.data[0]
          })
        }
      })
      .catch(err => {
        console.error(err)
      })
  },

  // 输入事件
  input(e) {
    const key = e.currentTarget.dataset.key
    this.setData({
      [`agent.${key}`]: e.detail.value
    })
  },

  // 选择头像
  chooseAvatar() {
    wx.chooseImage({
      count: 1,
      sizeType: ['original', 'compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePaths = res.tempFilePaths
        this.uploadAvatar(tempFilePaths[0])
      }
    })
  },

  // 上传头像
  uploadAvatar(filePath) {
    wx.cloud.uploadFile({
      cloudPath: 'agent/' + Date.now() + '.jpg',
      filePath: filePath,
      success: (res) => {
        this.setData({
          'agent.avatar': res.fileID
        })
      },
      fail: (err) => {
        console.error(err)
        wx.showToast({
          title: '上传失败',
          icon: 'none'
        })
      }
    })
  },

  // 保存经纪人信息
  saveAgent() {
    const db = wx.cloud.database()
    const agent = this.data.agent

    if (!agent.name) {
      wx.showToast({
        title: '请输入姓名',
        icon: 'none'
      })
      return
    }

    if (!agent.phone) {
      wx.showToast({
        title: '请输入电话',
        icon: 'none'
      })
      return
    }

    // 检查是否已有经纪人信息
    db.collection('agents')
      .get()
      .then(res => {
        if (res.data && res.data.length > 0) {
          // 更新已有信息
          db.collection('agents').doc(res.data[0]._id).update({
            data: {
              name: agent.name,
              phone: agent.phone,
              company: agent.company,
              desc: agent.desc,
              avatar: agent.avatar,
              updateTime: new Date()
            }
          }).then(() => {
            wx.showToast({
              title: '保存成功'
            })
          })
        } else {
          // 添加新信息
          db.collection('agents').add({
            data: {
              name: agent.name,
              phone: agent.phone,
              company: agent.company,
              desc: agent.desc,
              avatar: agent.avatar,
              createTime: new Date()
            }
          }).then(() => {
            wx.showToast({
              title: '保存成功'
            })
          })
        }
      })
      .catch(err => {
        console.error(err)
        wx.showToast({
          title: '保存失败',
          icon: 'none'
        })
      })
  },

  // 返回
  goBack() {
    wx.navigateBack()
  }
})